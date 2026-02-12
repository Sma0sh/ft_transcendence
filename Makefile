VENV = transcencence

all: build up

build:
	@docker compose -f docker-compose.yml build

migratels:
	@docker compose exec backend python manage.py showmigrations

migratemk:
	@docker compose exec backend python manage.py makemigrations

migrate:
	@docker compose exec backend python manage.py migrate
	
up:
	@docker compose -f docker-compose.yml up -d

down:
	@docker compose -f docker-compose.yml down

status:
	@$(eval service=$(filter-out $@,$(MAKECMDGOALS)))
	@docker compose -f docker-compose.yml logs $(service)

vclean:
	@docker compose -f docker-compose.yml down --rmi all -v

fclean: vclean
	@docker system prune -af --volumes

re: down all

lsd:
	@docker ps -a

lsv:
	@docker volume ls

venv:
	@python3 -m venv $(VENV)
	@source $(VENV)/bin/activate
	@pip install -r req.txt

out:
	@deactivate

.PHONY: all build up down status vclean fclean lsd lsv