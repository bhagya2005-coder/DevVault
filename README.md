
# DevVault

**A collaborative code snippet and developer knowledge management platform.**

DevVault helps developers and teams store, organize, discover,
version and share reusable code snippets through secure,
role-based collaborative workspaces.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Django](https://img.shields.io/badge/Django-Backend-092E20?logo=django)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Tests](https://img.shields.io/badge/Automated_Tests-55_Passed-brightgreen)

## Live Demo

- **Frontend:** [DevVault Live Application](https://dev-vault-kohl.vercel.app)
- **Backend:** [API Health Check](https://devvault-backend-f1do.onrender.com/api/health/)
- **Deployment:** Vercel + Render + Neon PostgreSQL

> The backend uses Render's free hosting plan.
> The first request after inactivity may take a minute or longer.

## Problem Statement

Developers frequently reuse code across multiple projects.
However, useful code snippets are often scattered across local
files, documentation, messaging applications and repositories.

This makes it difficult to:

- Discover previously written solutions.
- Maintain updated versions of reusable code.
- Share knowledge securely within development teams.
- Control access to confidential source code.
- Track changes and team contributions.

DevVault addresses these problems by providing a centralized
platform for organizing and collaborating on reusable code.

## Key Features

### Authentication and User Management

- User registration, login and logout.
- JWT access and refresh tokens.
- Automatic token refresh.
- Refresh token rotation and blacklisting.
- Protected frontend routes.
- User profile management.

### Collaborative Workspaces

- Create, update and delete workspaces.
- Invite team members through invitation links.
- Accept workspace invitations.
- Manage member roles and permissions.
- Remove workspace members.
- Isolate workspace data from unauthorized users.

### Code Snippet Management

- Create, read, update and delete code snippets.
- Monaco code editor with syntax highlighting.
- Support for multiple programming languages.
- Code copying.
- Search by title, description, code, tags and collections.
- Filter snippets by language, collection and tags.

### Collections and Tags

- Organize snippets into collections.
- Assign multiple tags to snippets.
- Filter snippets by collection or tag.
- Prevent duplicate collection and tag names within a workspace.

### Version History

- Automatically preserve versions when code or language changes.
- View previous snippet versions.
- Compare versions using a side-by-side difference editor.
- Restore previous versions while preserving history.

### Comments and Bookmarks

- Discuss snippets through comments.
- Edit and delete comments according to permissions.
- Bookmark frequently used snippets.
- Access saved snippets from a dedicated bookmarks page.
- Keep bookmarks personal to each user.

### Public Sharing

- Enable or disable public sharing.
- Generate unique public share links.
- Access shared snippets without authentication.
- Display public snippets in a read-only editor.
- Revoke public access by disabling sharing.
- Generate a new token when sharing is re-enabled.

### Activity Tracking and Dashboard

- Record workspace and snippet activities.
- Track membership changes and collaboration.
- Display recent activities on the dashboard.
- Filter and paginate workspace activity history.
- Display workspace, snippet, collection and bookmark counts.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| State Management | Zustand |
| HTTP Client | Axios |
| Code Editor | Monaco Editor |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Python, Django |
| REST API | Django REST Framework |
| Authentication | SimpleJWT |
| Database | PostgreSQL |
| Database Driver | Psycopg |
| Testing | Django TestCase, DRF APITestCase |
| Development Tools | Git, Postman, pgAdmin, VS Code |

## System Architecture

```mermaid
flowchart TD
    U[Browser / User] --> R[React Frontend]
    R --> Z[Zustand Auth Store]
    R --> A[Axios API Client]
    Z --> A

    A -->|REST API / JWT| D[Django REST Framework]

    D --> AC[Accounts]
    D --> W[Workspaces]
    D --> S[Snippets]
    D --> C[Collaboration]
    D --> L[Activity]

    AC --> ORM[Django ORM]
    W --> ORM
    S --> ORM
    C --> ORM
    L --> ORM

    ORM --> P[(PostgreSQL)]
```

The application follows a client-server architecture.

The React frontend communicates with Django REST Framework
through REST APIs. JWT authentication protects private endpoints.
Django ORM manages database operations, relationships,
constraints and transactions in PostgreSQL.

## Database Design

DevVault uses a relational database containing 11 custom models
across five Django applications.

```mermaid
erDiagram
    USER ||--o{ WORKSPACE : owns
    USER ||--o{ WORKSPACE_MEMBER : joins
    WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
    WORKSPACE ||--o{ INVITATION : provides
    WORKSPACE ||--o{ COLLECTION : contains
    WORKSPACE ||--o{ TAG : defines
    WORKSPACE ||--o{ SNIPPET : contains
    USER o|--o{ SNIPPET : authors
    COLLECTION o|--o{ SNIPPET : organizes
    SNIPPET }o--o{ TAG : categorized_by
    SNIPPET ||--o{ SNIPPET_VERSION : preserves
    SNIPPET ||--o{ COMMENT : receives
    USER o|--o{ COMMENT : writes
    USER ||--o{ BOOKMARK : saves
    SNIPPET ||--o{ BOOKMARK : bookmarked_as
    WORKSPACE ||--o{ ACTIVITY_LOG : records
    USER o|--o{ ACTIVITY_LOG : performs
```

### Database Integrity

- Unique workspace membership per user.
- Unique collection names within a workspace.
- Unique tag names within a workspace.
- Unique snippet version numbers.
- Positive snippet version numbers.
- Unique personal bookmarks.
- Unique public share tokens.
- Foreign key relationships.
- Cascade deletion for dependent records.
- Transaction-based operations.

## Role-Based Access Control

| Operation | Owner | Admin | Editor | Viewer |
|---|:---:|:---:|:---:|:---:|
| View workspace | Yes | Yes | Yes | Yes |
| Edit workspace details | Yes | Yes | No | No |
| Delete workspace | Yes | No | No | No |
| Create snippets | Yes | Yes | Yes | No |
| Edit snippets | Yes | Yes | Yes | No |
| Delete snippets | Yes | Yes | No | No |
| View version history | Yes | Yes | Yes | Yes |
| Manage public sharing | Yes | Yes | No | No |
| Bookmark accessible snippets | Yes | Yes | Yes | Yes |
| View workspace activity | Yes | Yes | Yes | Yes |

Team management and comment operations are subject to additional
role and ownership checks.

Permissions are enforced by backend API views rather than
relying solely on frontend visibility.

## Project Structure

```text
DevVault/
|
|-- backend/
|   |-- accounts/
|   |-- activity/
|   |-- collaboration/
|   |-- config/
|   |-- snippets/
|   |-- workspaces/
|   |-- manage.py
|   |-- requirements.txt
|   |-- .env.example
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- constants/
|   |   |-- pages/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- store/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.js
|   |-- .env.example
|
|-- .gitignore
|-- README.md
```

## Getting Started

### Prerequisites

- Python 3.12
- Node.js and npm (developed using Node.js 26)
- PostgreSQL
- Git

### 1. Backend Setup

From the project root:

```powershell
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks script execution, enable script execution
for the current terminal session only:

```powershell
Set-ExecutionPolicy -Scope Process RemoteSigned
```

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

### 2. PostgreSQL Setup

Create a local PostgreSQL database and a dedicated database
role using pgAdmin or psql.

Use the following database configuration:

- Database: devvault
- Database user: devvault_user
- Host: localhost
- Port: 5432

Ensure the database role has the permissions required to
create and manage tables in the development database.

### 3. Backend Environment Variables

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Configure the local `.env` file:

```env
SECRET_KEY=your_generated_secret_key
DEBUG=True

DB_NAME=devvault
DB_USER=devvault_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

Generate a unique Django secret key:

```powershell
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Keep the generated key and database password private.

### 4. Apply Database Migrations

```powershell
python manage.py migrate
```

Optionally create a Django administrator:

```powershell
python manage.py createsuperuser
```

Start the Django development server:

```powershell
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

Django Admin:

http://127.0.0.1:8000/admin/

Health Check:

http://127.0.0.1:8000/api/health/

### 5. Frontend Setup

Open a separate terminal from the project root:

```powershell
cd frontend
npm ci
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Configure:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the frontend:

```powershell
npm run dev
```

Open:

http://localhost:5173/

## API Reference

### Authentication

| Method | Endpoint |
|---|---|
| GET | `/api/health/` |
| POST | `/api/auth/register/` |
| POST | `/api/auth/login/` |
| POST | `/api/auth/token/refresh/` |
| GET | `/api/auth/me/` |
| PATCH | `/api/auth/me/` |
| POST | `/api/auth/logout/` |

### Workspaces and Team Management

| Method | Endpoint |
|---|---|
| GET, POST | `/api/workspaces/` |
| GET, PATCH, DELETE | `/api/workspaces/{id}/` |
| GET | `/api/workspaces/stats/` |
| GET | `/api/workspaces/{id}/members/` |
| PATCH, DELETE | `/api/workspaces/{id}/members/{member_id}/` |
| GET, POST | `/api/workspaces/{id}/invitations/` |
| DELETE | `/api/workspaces/{id}/invitations/{invitation_id}/` |
| GET | `/api/invitations/{token}/` |
| POST | `/api/invitations/{token}/accept/` |

### Snippet Management

| Method | Endpoint |
|---|---|
| GET, POST | `/api/workspaces/{id}/snippets/` |
| GET, PATCH, DELETE | `/api/workspaces/{id}/snippets/{snippet_id}/` |

Example filters:

```text
/api/workspaces/1/snippets/?search=binary
/api/workspaces/1/snippets/?language=python
/api/workspaces/1/snippets/?collection=2
/api/workspaces/1/snippets/?tag=3
```

### Collections and Tags

| Method | Endpoint |
|---|---|
| GET, POST | `/api/workspaces/{id}/collections/` |
| GET, PATCH, DELETE | `/api/workspaces/{id}/collections/{object_id}/` |
| GET, POST | `/api/workspaces/{id}/tags/` |
| GET, PATCH, DELETE | `/api/workspaces/{id}/tags/{object_id}/` |

### Version History

| Method | Endpoint |
|---|---|
| GET | `/api/workspaces/{id}/snippets/{snippet_id}/versions/` |
| GET | `/api/workspaces/{id}/snippets/{snippet_id}/versions/{version_number}/` |
| POST | `/api/workspaces/{id}/snippets/{snippet_id}/versions/{version_number}/restore/` |

### Comments and Bookmarks

| Method | Endpoint |
|---|---|
| GET, POST | `/api/workspaces/{id}/snippets/{snippet_id}/comments/` |
| PATCH, DELETE | `/api/workspaces/{id}/snippets/{snippet_id}/comments/{comment_id}/` |
| GET | `/api/bookmarks/` |
| GET, POST, DELETE | `/api/workspaces/{id}/snippets/{snippet_id}/bookmark/` |

### Public Sharing

| Method | Endpoint |
|---|---|
| GET | `/api/workspaces/{id}/snippets/{snippet_id}/sharing/` |
| POST | `/api/workspaces/{id}/snippets/{snippet_id}/sharing/` |
| DELETE | `/api/workspaces/{id}/snippets/{snippet_id}/sharing/` |
| GET | `/api/public/snippets/{token}/` |

### Activity History

| Method | Endpoint |
|---|---|
| GET | `/api/activity/` |
| GET | `/api/workspaces/{id}/activity/` |

Supported query parameters include `page`, `page_size`
and `action`.

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant B as Django API
    participant DB as PostgreSQL

    U->>F: Username and password
    F->>B: POST /api/auth/login/
    B->>DB: Validate credentials
    DB-->>B: User record
    B-->>F: Access and refresh tokens
    F->>B: Authenticated API request
    B-->>F: Protected resource
    Note over F,B: Access token expires
    F->>B: POST /api/auth/token/refresh/
    B-->>F: New token pair
    F->>B: Retry authenticated request
    B-->>F: Protected resource
```

The backend uses short-lived access tokens and refresh token
rotation with blacklisting.

## Security Features

- Django password hashing and validation.
- JWT-based authentication.
- Refresh token rotation and blacklisting.
- Protected frontend and backend routes.
- Workspace membership checks.
- Role-based authorization.
- User-level bookmark and profile isolation.
- Database constraints and transactions.
- Environment-based credential management.
- Revocable public sharing tokens.
- Restricted public API response fields.

## Automated Testing

DevVault includes 55 automated backend API tests.

| Test Module | Tests | Status |
|---|---:|---|
| Authentication and user profiles | 22 | Passed |
| Public snippet sharing | 13 | Passed |
| Activity logs | 10 | Passed |
| Personal bookmarks | 10 | Passed |
| Total | 55 | Passed |

Latest recorded backend test run: 40.645 seconds.

Run the entire test suite:

```powershell
cd backend
python manage.py test -v 2
```

Django uses a separate test database. For local development,
the PostgreSQL role requires temporary database creation
permission or an appropriately configured test database.

Additional Django checks:

```powershell
python manage.py check
python manage.py makemigrations --check --dry-run
```

### Frontend Verification

```powershell
cd frontend
npm run lint
npm run build
npm audit
```

Latest recorded verification results:

- 0 lint errors.
- 0 lint warnings.
- 0 vulnerabilities reported by npm audit.
- Successful production build.

## Application Screenshots

### 1. Home Page

![Home Page](docs/screenshots/home.png)

### 2. Authentication

![Login Page](docs/screenshots/login.png)

### 3. Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### 4. Workspace Management

![Workspaces](docs/screenshots/workspaces.png)

### 5. Code Snippet Editor

![Snippet Editor](docs/screenshots/snippet-editor.png)

### 6. Team Management

![Team Management](docs/screenshots/teammanagement.png)

### 7. Version History

![Version History](docs/screenshots/versionhistory.png)

### 8. Public Snippet Sharing

![Public Sharing](docs/screenshots/public-sharing.png)

### 9. Personal Bookmarks

![Bookmarks](docs/screenshots/bookmarks.png)

### 10. Activity History

![Activity History](docs/screenshots/activity.png)

## Known Limitations

- Access tokens may remain valid until expiration after logout.
- Email verification and password reset are not implemented.
- Workspace invitations use shareable links.
- Public links expose the latest saved version of the snippet.
- Revoking a public link cannot retract previously copied code.
- Activity updates use manual refresh rather than WebSockets.
- Monaco Editor produces a relatively large lazy-loaded bundle.
- Production deployment and comprehensive security testing
  remain separate from local development verification.
- Some core CRUD and collaboration workflows have been
  manually tested rather than covered by automated tests.

## Future Enhancements

- Email verification and password recovery.
- Authentication rate limiting.
- Real-time collaboration.
- Email-based invitation delivery.
- GitHub integration.
- Snippet import and export.
- Additional automated integration tests.

## Project Status
- Core application development is complete.
- All 55 automated backend tests have passed.
- Frontend linting and production build verification are complete.
- Frontend is successfully deployed on Vercel.
- Backend is successfully deployed on Render.
- Production database is hosted on Neon PostgreSQL.
- Live application functionality has been manually verified.

**Status: Completed and Live**
