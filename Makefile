VENV = transcencence

all: build up wait migratemk migrate superuser

build:
	@docker compose -f docker-compose.yml build

#### DATABASE CHANGES
migratels:
	@docker compose exec backend python manage.py showmigrations

migratemk:
	@docker compose exec backend python manage.py makemigrations

migrate:
	@docker compose exec backend python manage.py migrate

### SUPERUSER - access backend after migration
superuser:
	@docker-compose exec backend python manage.py createsuperuser --noinput --username admin --email admin@example.com || true

del-superuser:
	@docker-compose exec backend python manage.py shell -c "from django.contrib.auth.models import User; User.objects.filter(username='admin').delete()"

#### CODE CHANGES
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

wait:
	@sleep 10


########################################### VIRTUAL ENVIORONMENT ######################################
venv:
	@python3 -m venv $(VENV)
	@source $(VENV)/bin/activate
	@pip install -r req.txt


### it doesnt work in Makefile -.-
#out:
#	@deactivate

.PHONY: all build up down status vclean fclean lsd lsv wait superuser venv