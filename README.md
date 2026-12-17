# DevVault

DevVault is a collaborative code snippet and developer
knowledge management platform designed to help developers
organize, share, and reuse code efficiently.

## Planned Features

- User authentication using JWT
- Collaborative workspaces
- Role-based access control
- Code snippet management
- Syntax highlighting
- Collections and tags
- Snippet version history
- Comments and bookmarks
- Workspace invitations
- Activity tracking
- Public and private snippet sharing

## Technology Stack

### Frontend
- React
- Vite

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL

### Development Tools
- Git
- Postman
- pgAdmin
- VS Code

## Development Progress

### Day 1 - Project Setup
- Configured development environment
- Initialized Django backend
- Initialized React frontend
- Created health check API
- Connected frontend and backend
- Initialized Git repository

### Day 2 - Database and Models
- Designed relational database schema
- Configured PostgreSQL
- Configured environment variables
- Implemented custom user model
- Created five Django applications
- Implemented eleven custom models
- Applied database migrations
- Created twenty-one database tables
- Configured Django Admin
- Tested CRUD operations
- Verified relationships and constraints

## Project Status

Currently under development.

## Day 3 - Backend Authentication

### Completed Features

- JWT-based authentication using Django REST Framework
  and SimpleJWT.
- User registration with password hashing and validation.
- Duplicate username and email validation.
- User login with access and refresh tokens.
- Access token lifetime of 15 minutes.
- Refresh token lifetime of 7 days.
- Refresh token rotation and blacklisting.
- Authenticated user profile retrieval and updates.
- User profile isolation.
- Privilege escalation protection.
- Logout with refresh token revocation.
- Refresh token ownership validation.

### Authentication API Endpoints

| Method | Endpoint | Authentication |
|--------|----------|----------------|
| POST | /api/auth/register/ | Public |
| POST | /api/auth/login/ | Public |
| POST | /api/auth/token/refresh/ | Refresh token |
| GET | /api/auth/me/ | Access token |
| PATCH | /api/auth/me/ | Access token |
| POST | /api/auth/logout/ | Access + refresh token |

### Automated Testing

Implemented 22 automated API tests using DRF APITestCase.

| Module | Tests | Status |
|--------|-------|--------|
| Health Check | 1 | Passed |
| Registration | 6 | Passed |
| Login | 3 | Passed |
| Token Refresh | 3 | Passed |
| User Profile | 5 | Passed |
| Logout | 4 | Passed |
| Total | 22 | Passed |

Test execution time: 14.354 seconds.
Test pass rate: 100%.

### Running Automated Tests

From the backend directory:

    python manage.py test accounts --verbosity=2

Django uses a separate PostgreSQL test database.
The local database role requires temporary database
creation permission or a configured test database.

### Security Measures

- Password hashing using Django's password hashers.
- Environment-based secret management.
- Protected API endpoints by default.
- JWT refresh token rotation and revocation.
- Read-only identity fields.
- User-level data isolation.
- Principle of least privilege for database access.

### Known Limitations

- Access tokens remain valid until expiry after logout.
- Email verification and password reset are not yet implemented.
- Authentication rate limiting is not yet implemented.
- Automated tests cover core authentication functionality,
  not exhaustive security testing.

### Next Milestone

Day 4 - Frontend Authentication using React and Zustand.