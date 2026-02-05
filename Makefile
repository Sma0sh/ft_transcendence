all: build up migrate

build:
	@docker compose -f docker-compose.yml build

showmigrations:
	@docker compose exec backend python manage.py showmigrations

migrate:
	@docker compose exec backend python manage.py makemigrations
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

.PHONY: all build up down status vclean fclean lsd lsv