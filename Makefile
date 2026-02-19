VENV = transcencence

all: build up wait_db migratemk migrate fill_db

build:
	@docker compose -f docker-compose.yml build

fill_db:
	@docker compose exec backend python manage.py seed_db

#### DATABASE CHANGES
migratels:
	@docker compose exec backend python manage.py showmigrations

migratemk:
	@docker compose exec backend python manage.py makemigrations

migrate:
	@docker compose exec backend python manage.py migrate


#### CODE CHANGES
up:
	@docker compose -f docker-compose.yml up -d

down:
	@docker compose -f docker-compose.yml down

status:
	@$(eval service=$(filter-out $@,$(MAKECMDGOALS)))
	@docker compose -f docker-compose.yml logs $(service)

fclean:
	@docker compose -f docker-compose.yml down --rmi local -v
	@echo " Would you like to rm mysql image and volumes?(yes/no)"
	@read confirm; \
	if [ "$$confirm" = "yes" ]; then \
		echo "Removing all images..."; \
		docker compose -f docker-compose.yml down --rmi all -v; \
		@docker system prune -af --volumes \
	else \
		echo "Keeping MySQL image."; \
	fi

re: down all

lsd:
	@docker ps -a

lsv:
	@docker volume ls

wait:
	@sleep 10

wait_db:
	@echo "Waiting for database..."
	@while ! docker-compose exec -T mysql mysqladmin ping -h localhost --silent; do \
		sleep 2; \
	done
	@sleep 3


########################################### VIRTUAL ENVIORONMENT ######################################
venv:
	@python3 -m venv $(VENV)
	@source $(VENV)/bin/activate
	@pip install -r req.txt


### it doesnt work in Makefile -.-
#out:
#	@deactivate

.PHONY: all build up down status vclean fclean lsd lsv wait superuser venv