_This project has been created as part of the 42 curriculum by diteixei, mfortuna, mloureir, tchow-so._

# TaskCast

## Description

**TaskCast** is a collaborative task management web application designed for teams working within organizations. It provides a structured hierarchy of **Enterprises → Workspaces → Projects → Tasks**, enabling teams to coordinate work, communicate in real time, and manage files in one place.

**Key features:**
- Enterprise-based organization system with role-based access control (admin, editor, member)
- Hierarchical structure: Enterprise → Workspace → Project → Task
- Real-time chat between users, using WebSockets
- Live UI updates across all connected clients on data changes (broadcast)
- User profiles with avatar upload, friends list ("Connections"), and online status
- Google OAuth login and email-based Two-Factor Authentication (2FA)
- File upload and management for tasks and workspaces
- Password recovery via email
- Secured public REST API with API key authentication, rate limiting, and OpenAPI documentation
- Privacy Policy and Terms of Service pages (GDPR-compliant)

## Instructions

### Prerequisites

| Dependency | Purpose |
|---|---|
| [Docker](https://docs.docker.com/get-docker/) v20+ and Docker Compose plugin | Containerization (all services) |
| `python3` + `pip` | Secret key generation at setup time |
| `openssl` | Self-signed SSL certificate generation |
| `python3 -m django` | Used by the Makefile to generate the Django secret key |

To install missing dependencies automatically, run:
```bash
make install-deps
```

### Step-by-step setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/teresa-chow/42-ft_transcendence.git
   cd 42-ft_transcendence
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in the required secret values (marked `CHANGE_ME`):
   - `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` — database credentials
   - `DJANGO_SUPERUSER_PASSWORD` — admin panel access
   - `EMAIL_SUPPORT`, `EMAIL_SUPPORT_PASSWORD` — for password recovery and 2FA emails

3. **Build and launch (single command):**
   ```bash
   make launch
   ```
   This will automatically:
   - Verify dependencies
   - Generate the SSL certificate (self-signed)
   - Generate the Django secret key
   - Add `taskcast.42.fr` to `/etc/hosts` (requires `sudo`)
   - Build and start all Docker containers (MySQL, Redis, Django/Daphne, React, Nginx)
   - Run database migrations and collect static files

4. **Access the application:**
   Open **[https://taskcast.42.fr](https://taskcast.42.fr)** in your browser.

   > The SSL certificate is self-signed — accept the browser security warning to proceed.

### Other useful commands

| Command | Description |
|---|---|
| `make up` | Start already-built containers |
| `make down` | Stop and remove containers |
| `make rebuild` | Full stop → rebuild → relaunch |
| `make logs` | Show logs for all services |
| `make logs <service>` | Show logs for a specific service (e.g., `make logs api`) |
| `make ps` | List running containers |

___

## Team Information

| Member | GitHub | Login | Role(s) |
|---|---|---|---|
| Diogo Sousa | [@Sma0sh](https://github.com/Sma0sh) | diteixei | Developer + Tech Lead |
| Maria Fortunato | [@mfortuna23](https://github.com/mfortuna23) | mfortuna | Developer + PO |
| Miguel Mota | [@mota494](https://github.com/mota494) | mloureir | Developer |
| Teresa Chow | [@teresa-chow](https://github.com/teresa-chow) | tchow-so | Developer + PM |

**Role descriptions:**
- **Product Owner**: _Defines the product vision, prioritizes features, and ensures the project meets user needs._
- **Project Manager**: _Facilitates team coordination and removes obstacles._
- **Technical Lead / Architect**: _Oversees technical decisions and architecture._
- **Developer**: _Implement features and modules._


## Project Management

**Work distribution**
Work was distributed among team members mostly by feature and according to the project roadmap. In a self-organized and agile way, developers pulled tasks/features once they became available to take in more work.

**Tools used for project management**
GitHub projects (abandoned), GitHub

**Communication channels**
Whatsapp, Google meetings (once a week)

**Development strategy**
1. Branching strategy: hybrid **GitHub Flow** and **trunk-based** development approach

2. Conventional Commits adoption:
`feat:` — new features or enhancements
`fix:` — bug fixes
`chore:` — maintenance, tooling, or non-functional changes
`docs:` — documentation updates

3. Pull requests, PR template, and code reviews:
- Changes submitted through pull requests
- Contributors follow the pull request template
- Every pull request requires peer review before merging
- Feedback should be addressed before approval and integration


## System architecture and modules

### Architecture: monolithic application

All services run as Docker containers orchestrated by Docker Compose. Inter-service communication uses Docker internal networks (no exposed ports except Nginx on 80/443). Services are segregated across two separate networks: frontend and backend.

```
Browser (HTTPS)
      │
      ▼
   Nginx (reverse proxy, HTTPS termination, static file serving)
   ├── /* ─────────────────────────────────▶ React frontend (Vite build)
   └── /api/* ─────────────────────────────▶ Django backend (Daphne ASGI)
                                                ├── REST API (DRF ViewSets)
                                                ├── WebSocket consumers
                                                │        └── Redis (channel layer)
                                                └── MySQL (primary database)
```


## Technical Stack

**Frontend:**
- **React** (via Vite) — component-based Single Page Application (SPA) with client-side routing (React Router)
- **Tailwind CSS** + custom CSS — styling and responsive layout
- **WebSocket API** — real-time chat and live broadcast updates

**Backend:**
- **Django** + **Django REST Framework** — REST API with ViewSets, serializers, and routers
- **Django Channels** + **Daphne** — ASGI server for WebSocket support
- **djangorestframework-simplejwt** — JWT access + refresh token authentication
- **djangorestframework-api-key** — secured public API key system
- **drf-spectacular** — auto-generated OpenAPI documentation
- **google-auth** + **requests** — Google OAuth 2.0 integration
- **Pillow** — image processing (avatar upload and resizing)
- **WhiteNoise** — static file serving

**Database:**
- **MySQL 8.0** — relational database (chosen for its maturity, ACID compliance, and solid Django ORM support via PyMySQL)

**Infrastructure:**
- **Redis 7** — WebSocket channel layer message broker
- **Nginx** — reverse proxy, HTTPS termination, and static/media file serving
- **Docker + Docker Compose** — full containerization, single-command deployment
- **OpenSSL** — self-signed SSL certificate

**Automation:**
- - **Make** — task automation for common dev commands (build, start, stop, clean)


### Modules:

| Module | Category | Type | Points |
|---|---|---|---|
| Use a frontend framework (React) | Web | Minor | 1 |
| Use a backend framework (Django) | Web | Minor | 1 |
| Real-time features using WebSockets | Web | Major | 2 |
| User interaction (chat, profile, friends) | Web | Major | 2 |
| Public API (API key, rate limiting, OpenAPI, 5+ endpoints) | Web | Major | 2 |
| ORM for the databases (Django) | Web | Minor | 1 |
| File upload and management system | Web | Minor | 1 |
| Support for additional browsers (Firefox, Chrome, Brave) | Accessibility | Minor | 1 |
| Standard user management and authentication | User Management | Major | 2 |
| OAuth 2.0 (Google) | User Management | Minor | 1 |
| Advanced permissions system (roles CRUD) | User Management | Major | 2 |
| Organization system (Enterprises) | User Management | Major | 2 |
| 2FA (email verification code) | User Management | Minor | 1 |

**Total: 19 points**

## Features List

| Feature | Description |
|---|---|
| User registration | Email + password sign-up with frontend and backend validation |
| Email-based 2FA | Verification code sent to email on every login |
| Google OAuth login | Sign in with Google via access token flow |
| Password recovery | Request/verify/reset password via email |
| JWT authentication | Access + refresh token-based session management |
| User profile | View and edit personal information (name, email, avatar) |
| Avatar upload / removal | Upload or remove profile pictures with preview |
| Friends system | Add and remove friends, view friends list |
| Online status | Real-time online/offline presence indicator |
| Enterprise (Organization) | Create an enterprise, manage membership via invite codes |
| Enterprise role management | Assign admin/editor/member roles, remove members |
| Workspaces | Create and manage workspaces within an enterprise |
| Workspace members | Add/remove members with role assignment |
| Workspace file upload | Upload, preview, and delete files attached to workspaces |
| Projects | Create and manage projects within workspaces, with due dates |
| Project members | Assign enterprise users to projects |
| Tasks | Create/edit/delete tasks with status (to-do/in-progress/done) and priority |
| Task assignment | Assign tasks to project members |
| Task comments | Add and view comments on tasks |
| Task file upload | Upload and download files attached to tasks |
| Real-time chat | 1-on-1 messaging via WebSockets, with contact list |
| Live broadcast | WebSocket-based real-time UI updates on all CRUD actions |
| Public API | REST API with API key auth, rate limiting, and OpenAPI docs |
| Rate limiting | Global rate limits (100/hr anonymous, 1000/hr authenticated) |
| 404 page | Custom not-found page for invalid routes |
| Privacy Policy | Full GDPR-compliant privacy policy accessible from all pages |
| Terms of Service | Full terms of service page accessible from all pages |
| HTTPS | All external traffic served over HTTPS via Nginx + self-signed SSL |

## Database schema

The database uses MySQL 8.0 with the following entities and relationships:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              ENTITY RELATIONSHIPS                            │
└──────────────────────────────────────────────────────────────────────────────┘

Users ─────────────────────────── Enterprise_member ──────────── Enterprise
  │  (friends: M2M self-ref)           role: admin/editor/member      │
  │                                                                    │
  │                                                              Workspace
  │                                                                    │
  ├─── Workspace_member ──────────────────────────────────── Workspace │
  │         role: admin/member                                         │
  │                                                              Project
  │                                                                    │
  ├─── Project_member ─────────────────────────────────── Project     │
  │         role: admin/member                                         │
  │                                                               Task │
  │                                                         assigned_to│(M2M)
  ├─── Task_Comments ──────────────────────────────────────── Task ───┘
  │
  ├─── WorkspaceFile (uploaded_by FK)
  │
  ├─── TaskFile (uploaded_by FK)
  │
  ├─── Chat ──── Message (sender FK)
  │    members: M2M → Users
  │
  └─── profile_picture_file (ImageField)
```

**Key models:**

| Model | Key fields |
|---|---|
| `Users` | first_name, last_name, email, password (bcrypt), is_super, profile_picture_file, oauth_provider, oauth_id, is_google_user, login_attempts, last_seen, friends (M2M) |
| `Enterprise` | name |
| `Enterprise_member` | enterprise (FK), user (FK), role (admin/editor/member) — unique together |
| `Workspace` | name, owner (FK→Users), enterprise (FK) |
| `Workspace_member` | workspace (FK), user (FK), role (admin/member), joined_at — unique together |
| `WorkspaceFile` | workspace (FK), uploaded_by (FK), file, original_name, uploaded_at |
| `Project` | name, description, workspace (FK), owner (FK), created_at, due_date |
| `Project_member` | project (FK), user (FK), role (admin/member) — unique together |
| `Task` | name, description, project (FK), assigned_to (M2M→Users), created_by (FK), status (todo/in_progress/done), priority, created_at, updated_at, due_date |
| `Task_Comments` | user (FK), task (FK), comment |
| `TaskFile` | task (FK), uploaded_by (FK), file, original_name, uploaded_at |
| `Chat` | members (M2M→Users), created_at |
| `Message` | chat (FK), sender (FK→Users), content, sent_at |

## Individual contributions

**Diogo Sousa** [@Sma0sh](https://github.com/Sma0sh), _diteixei_ — **Developer & Tech Lead**
- Project Setup: Initialized full-stack project with Django REST Framework, React + Vite, and Tailwind CSS, containerized with Docker
- Frontend Development: Implemented real-time online status and integrated frontend components with backend REST APIs
- API Development: Designed and developed REST API endpoints && methods, and API key authentication, rate limiting, public/admin access separation, and OpenAPI documentati (swagger)
- Debugging and code review

**Maria Fortunato** [@mfortuna23](https://github.com/mfortuna23), _mfortuna_ — **Developer & Product Owner**
- Database design & implementation: created and maintained Django data models, defining the application's database schema and relationships
- Feature/module: full-stack CRUD operations (frontend and backend) for core application entities
- Authentication & security: implemented JWT authentication with access and refresh token-based session management
- API development: developed backend endpoints and integrated frontend components with REST APIs
- Debugging and code review
- Co-coordination: facilitating team meetings

**Miguel Mota** [@mota494](https://github.com/mota494), _mloureir_ — **Developer**
- Product concept
- Created google login oauth 
- Implementation of file upload capabilities
- Profile pictures for users
- Debugging and code review


**Teresa Chow** [@teresa-chow](https://github.com/teresa-chow), _tchow-so_ — **Developer & Project Manager**
- Planning: foundational flowchart and Entity Relationship Diagram (ERD) -- iterated over, recommended Swagger adoption for API documentation
- Infrastruture: container orchestration (Docker Compose), reverse proxy (nginx) and HTTPS, healthchecks, network segmentation
- Automation: contributes to Makefile automation rules
- Code hygiene: rotate exposed credentials, use secrets, strengthening code patterns
- Feature/module: websockets
- Debugging and code review
- Coordination: scheduling and co-facilitating team meetings, branching strategy, adoption of conventional commits, PR template, github projects set up

___
## Resources

- Django documentation — https://docs.djangoproject.com/
- Django REST Framework — https://www.django-rest-framework.org/
- Django Channels — https://channels.readthedocs.io/
- drf-spectacular (OpenAPI) — https://drf-spectacular.readthedocs.io/
- Docker documentation — https://docs.docker.com/
- MySQL documentation — https://dev.mysql.com/doc/
- Google OAuth 2.0 — https://developers.google.com/identity/protocols/oauth2
- djangorestframework-api-key — https://florimondmanca.github.io/djangorestframework-api-key/
- Vite — https://vite.dev
- React — https://react.dev

### AI Usage

AI  models assisted the team by tutoring and guiding us through unfamiliar technologies, helping debug issues across the codebase, and reducing time spent on repetitive tasks such as generating seed data. Models used: OpenAI(ChatGPT, Codex), Anthropic(Claude, Claude code).

All AI-generated content was critically reviewed, tested, and adapted by the team before integration.

___
### License
[MIT License](./LICENSE)
