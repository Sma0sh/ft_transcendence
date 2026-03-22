learning django, working with users

backend/backend all connections
backend/backend/manage.py -- added users app

cretate project users 
```bash
docker compose exec backend python manage.py startapp users  
```

added mysql MACOS
```bash
brew install mysql pkg-config && pip install mysqlclient  
```

pip install django-import-export


CREATE VIRTUAL ENVIRONMENT
```bash
python3 -m venv myenv
```

ACTIVATE VIRTUAL ENVIRONMENT for MACOS
```bash
source myenv/bin/activate
```

DEACTIVATE
```bash
deactivate
```

API 
	- added `django-cors-headers` package - Frontend can call backend API
    - Login endpoint now available at `/api/login/` as expected by frontend

Frontend
   - Implemented client-side routing with React Router
   - Created authentication state management in App.jsx
   - Added session persistence (user stays logged in on page refresh)
   - Added logout functionality


   redo views and serializers of each module.
   Use serializer to filter witch filds you can access depending on the context
   Use views to filter witch object you can see and call serializer with context
