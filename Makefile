build:
	docker compose -f docker-compose.yml build

up:
	docker compose -f docker-compose.yml up -d

down:
	docker compose -f docker-compose.yml down

status:
	$(eval service=$(filter-out $@,$(MAKECMDGOALS)))
	docker compose -f docker-compose.yml logs $(service)

vclean:
	docker compose -f docker-compose.yml down --rmi all -v

fclean: vclean
	docker system prune -af --volumes

lsd:
	docker ps -a

lsv:
	docker volume ls