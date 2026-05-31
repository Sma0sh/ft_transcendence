# ============================================================================ #
# 42 NETWORK FT_TRANSCENDENCE                                                  #
# Diogo Teixeira, Maria Fortunato, Miguel Loureiro, Teresa Chow, 2026          #
# ============================================================================ #

VENV = .venv
CERT_DIR = ssl
DOMAIN_NAME=taskcast.42.fr

# ============================================================================ #
# RULES                                                                        #
# ============================================================================ #

##@ BUILD AND LAUNCH THE PROJECT

launch: check-deps env certs setup secrets build migratemk migrate fill_db staticfiles ## Build and launch the project

up:	## Create and start containers
	docker compose up -d

build:	## Create and build images before starting containers
	docker compose up --build -d

down:	## Stop and remove containers, networks, delete secrets
	docker compose down
	rm -rf ./secrets/

downv:	## [destructive] Stop and remove containers, networks, and remove named volumes
	docker compose down -v
	rm -rf ./secrets/

pruneall: ## [destructive] Remove all project's containers, images, and volumes and prune all unused Docker data
	docker compose down --rmi all -v
	docker system prune -af --volumes

rebuild: down launch  ## Stop and remove containers, rebuild and launch

##@ DEPENDENCIES

check-deps:	## Check if all required dependencies are installed
	@echo "Checking dependencies..."
	@ok=1; \
	command -v docker >/dev/null 2>&1 \
		&& echo "  $(CYA)✓$(NC) docker $$(docker --version | grep -oP '\d+\.\d+\.\d+')" \
		|| { echo "  $(RED)✗$(NC) docker not found"; ok=0; }; \
	command -v docker compose >/dev/null 2>&1 \
		&& echo "  $(CYA)✓$(NC) docker compose $$(docker compose version --short 2>/dev/null)" \
		|| { echo "  $(RED)✗$(NC) docker compose not found"; ok=0; }; \
	command -v python3 >/dev/null 2>&1 \
		&& echo "  $(CYA)✓$(NC) python3 $$(python3 --version | cut -d' ' -f2)" \
		|| { echo "  $(RED)✗$(NC) python3 not found"; ok=0; }; \
	command -v openssl >/dev/null 2>&1 \
		&& echo "  $(CYA)✓$(NC) openssl $$(openssl version | cut -d' ' -f2)" \
		|| { echo "  $(RED)✗$(NC) openssl not found"; ok=0; }; \
	python3 -c "import django" >/dev/null 2>&1 \
		&& echo "  $(CYA)✓$(NC) python3-django (for secret generation)" \
		|| { echo "  $(RED)✗$(NC) python3 django module not found"; ok=0; }; \
	if [ $$ok -eq 0 ]; then \
		echo "\n  Run $(YEL)make install-deps$(NC) to install missing dependencies."; \
		exit 1; \
	else \
		echo "  All dependencies satisfied."; \
	fi

install-deps:	## Install required dependencies (Docker, Python3, OpenSSL, Django)
	@echo "Installing dependencies (requires sudo)..."
	@sudo apt-get update -qq
	@sudo apt-get install -y -qq \
		ca-certificates curl gnupg lsb-release \
		python3 python3-pip python3-venv \
		openssl
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "Installing Docker..."; \
		sudo install -m 0755 -d /etc/apt/keyrings; \
		curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg; \
		sudo chmod a+r /etc/apt/keyrings/docker.gpg; \
		echo "deb [arch=$$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
			https://download.docker.com/linux/ubuntu $$(lsb_release -cs) stable" | \
			sudo tee /etc/apt/sources.list.d/docker.list > /dev/null; \
		sudo apt-get update -qq; \
		sudo apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-compose-plugin; \
		sudo usermod -aG docker $$USER; \
		echo "$(YEL)NOTE:$(NC) Log out and back in for Docker group to take effect."; \
	else \
		echo "  Docker already installed."; \
	fi
	@pip3 install --quiet --break-system-packages django 2>/dev/null \
		|| pip3 install --quiet django
	@echo "$(CYA)Done.$(NC) Run $(YEL)make check-deps$(NC) to verify."

##@ SETUP

setup:	## Set custom domain to point to localhost
	@grep -q "$(DOMAIN_NAME)" /etc/hosts \
		|| sudo sh -c "echo '127.0.0.1 $(DOMAIN_NAME)' >> /etc/hosts"

env: ## Copy .env from template (if not set)
	@if [ ! -f ".env" ]; then \
		cp .env.example .env; \
	fi;

certs: ## Generate ssl certificates
	@if [ ! -f "${CERT_DIR}/cert.crt" ] || [ ! -f "${CERT_DIR}/priv.key" ]; then \
		mkdir -p "${CERT_DIR}"; \
		openssl genrsa -out "${CERT_DIR}/priv.key" 2048; \
   		openssl req -new -x509 -key "${CERT_DIR}/priv.key" \
			-out "${CERT_DIR}/cert.crt" -days 365 \
			-subj "/C=US/ST=State/L=City/O=Org/OU=OrgUnit/CN=${DOMAIN_NAME}"; \
	fi;

secrets:	## Generate temp passwords (if not set)
	@mkdir -p secrets
	@python3 -c "from django.core.management.utils import get_random_secret_key; \
		print(get_random_secret_key())" | tr -d '\n' > secrets/django_secret_key.txt

##@ LISTS

ls_i:	## List images
	docker images

ls_ci:	## List images used by the created containers
	docker compose images

ls_v:	## List volumes
	docker compose volumes

ps:	## List containers
	docker compose ps

psa:	## Show all containers (running and not running)
	docker compose ps -a


##@ LOGS

logs:	## Show logs for a given service or all services
	@$(eval service=$(filter-out $@,$(MAKECMDGOALS)))
	docker compose logs $(service)

#---------------------------------------------------------------------
# review: temp? should be handled in container entrypoint
fill_db:
	docker compose exec api python manage.py seed_db

migratels:
	docker compose exec api python manage.py showmigrations

migratemk:
	docker compose exec api python manage.py makemigrations

migrate:
	docker compose exec api python manage.py migrate

staticfiles:
	docker compose exec api python manage.py collectstatic
#---------------------------------------------------------------------

##@ VIRTUAL ENVIRONMENT

venv: ## Create virtual environment and install requirements
	python3 -m venv $(VENV)
	source $(VENV)/bin/activate
	pip install -r req.txt
	@echo "Run 'source $(VENV)/bin/activate' to activate the virtual environment.


##@ HELP

help:	## Display this help info
	@awk 'BEGIN { \
		FS = ":.*##"; \
		printf "$(WHI_B)USAGE$(NC)\n\t$(YEL)make$(NC)$(CYA)\t \
		<target>$(NC)\n"} \
		/^[a-zA-Z_0-9-]+:.*?##/ { \
		if ($$2 ~ /\[destructive\]/) \
			gsub(/\[destructive\]/, "$(RED)[destructive]$(NC)", $$2); \
		printf "\t$(CYA_B)%-15s$(NC) %s\n", $$1, $$2 } \
		/^##@/ { printf "\n$(WHI_B)%s$(NC)\n", \
		substr($$0, 5) } ' Makefile
	@echo

.PHONY: launch up build secrets down downv pruneall rebuild \
	setup env certs secrets ls_i ls_ci ls_v ps psa logs venv help \
	fill_db migratels migratemk migrate check-deps install-deps # review

# ============================================================================ #
# UTILS: SHELL FORMATTING                                                      #
# ============================================================================ #

# Reset to default
NC = \033[0m

# Regular text colors
RED = \033[0;31m
YEL = \033[0;33m
CYA = \033[0;36m

# Bold text colors
CYA_B = \033[1;36m
WHI_B = \033[1;37m