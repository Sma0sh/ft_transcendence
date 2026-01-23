--ANTES DE QUALQUER INSTALACAO LER TUDO ATE "FIN" (QUALQUER COISA/DUVIDA MANDEM DM/MSG)--

Esta parte nao vou escrever em ingles depois vemos como metemos mas quase de certeza voces devem conseguir dar run se for apartir do docker, se quiserem dar run sem docker têm que dar download de:

-python3 && pip (back) \
-node.js && npm (front) \
-django-admin && vite (nao sei estes dois sao neccessario, ja que so serviram para dar build da "base" de front e back) \
-docker && docker-compose (caso usem docker) 

Mas antes de qualquer tipo de run, como o gitignore tambem ignora certos files que eu meu ver sao presisos mas nao devem ir para o git. Facam estes cmds:

-Dentro da pasta back: \
    -pip install -r requirements.txt \
    -python3 manage.py migrate

TAVA A VER e vao presisar de fazer "docker compose up --build" de qualquer forma para o front por isso so corram sem docker depois de dar pelo menos uma vez este mesmo commando.

--FIN--

Run Project: 

run 2:              compose docker builld -> compose docker up \
run front or back:  compose docker up backend/frontend  

run front with no docker:   inside front folder -> npm run dev \
run back witth no docker:   inside back folder -> source venv/bin/activate * -> python3 manage.py runserver

*-> only if django-admin was download in a virtual environment in my case it was in "env/bin/activate"

frontend -> http://localhost:5173/ \
backend ->  http://localhost:8000/


TODO: Connect React to Django , MAKEFILE for Docker

REF:
-Create frontend/react + vite   (https://vite.dev/guide) \
-Create backend/django          (https://www.w3schools.com/django/django_create_project.php) \
-Dockerize django + react       (https://slimsaas.com/blog/docker-django-react) \
-and chatgpt \
