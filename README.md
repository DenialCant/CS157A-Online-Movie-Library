# CS 157A – Online Movie Library (MovieBox)

MovieBox is a full-stack web application that allows users to discover movies, manage personal watchlists, track watched movies, and assign personal ratings. The application uses a three-tier architecture with a web frontend, Spring Boot REST backend, and PostgreSQL database.

## Team Members

- **Daniel Khant** – Backend development, database design, integration, and testing.
- **Juan Tehuintle** – Frontend development and user interface design.

## Application Features

- User registration and authentication.
- Browse the movie catalog.
- Search and filter movies.
- View detailed movie information.
- Add movies to a personal watchlist.
- Mark movies as watched.
- Assign and update personal movie ratings.
- Remove movies from a personal library.
- Maintain independent libraries for each user.
- Persistent database storage.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Java 17, Spring Boot 3.5.16 |
| Database | PostgreSQL 17 |
| Database Access | Spring JdbcTemplate |
| Authentication | Spring Security, BCrypt |
| Build Tool | Maven |
| Deployment | Docker and Docker Compose |
| Testing | Python, Playwright, PostgreSQL |
| Version Control | Git and GitHub |

The application executes SQL statements directly through Spring JdbcTemplate without using an ORM.

## System Architecture

The application follows a three-tier architecture:

1. **Presentation Layer:** HTML, CSS, and JavaScript provide the user interface and communicate with the backend through REST APIs.
2. **Application Layer:** Spring Boot handles authentication, business logic, request validation, and database operations.
3. **Database Layer:** PostgreSQL stores user accounts, movies, genres, personal library entries, and ratings.

## Installation and Execution

### Prerequisites

- Git
- Docker Desktop or Docker Compose v2
- Internet connection for the initial build

### Step 1: Clone the Repository

```bash
git clone https://github.com/DenialCant/CS157A-Online-Movie-Library.git
cd CS157A-Online-Movie-Library
```

The `main` branch contains the complete integrated application.

### Step 2: Configure Environment Variables

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Open the `.env` file and configure two different locally chosen passwords for:

- `DB_PASSWORD`
- `DB_OWNER_PASSWORD`

Do not commit the `.env` file or database credentials to GitHub.

### Step 3: Build and Start the Application

```bash
docker compose up --build -d
```

Check the container status:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs --tail=80 api
```

### Step 4: Access the Application

Open the following URL in a web browser:

**http://localhost:8081**

The movie catalog API is available at:

http://localhost:8081/api/movies

The database is automatically initialized with sample data when the application is launched with a fresh database volume.

Newly registered users begin with an empty personal library.

### Stop and Restart the Application

Stop the application:

```bash
docker compose stop
```

Restart the application:

```bash
docker compose start
```

Remove the running containers:

```bash
docker compose down
```

The PostgreSQL database uses a named Docker volume to preserve data between restarts.

## Database Design

The database consists of five relational tables.

| Table | Description | Primary Key |
|---|---|---|
| `app_user` | User accounts and authentication information | `user_id` |
| `genre` | Movie genre information | `genre_id` |
| `movie` | Movie catalog and metadata | `movie_id` |
| `library_entry` | Personal watchlist and watched history | `user_id`, `movie_id` |
| `movie_rating` | Personal movie ratings | `user_id`, `movie_id` |

### Entity-Relationship Diagram

![Entity-Relationship Diagram](docs/erd.png)

### Database Normalization

The database is designed to satisfy Boyce-Codd Normal Form (BCNF). Each relation separates distinct entities and relationships, with non-trivial functional dependencies determined by candidate keys.

Movie ratings are stored separately from library entries to avoid unnecessary NULL values for unrated movies.

The database enforces data integrity through:

- Primary keys.
- Foreign keys.
- Composite primary keys.
- UNIQUE constraints.
- NOT NULL constraints.
- CHECK constraints.
- Cascading deletion.
- Rating range validation.
- Duplicate library entry prevention.

Detailed database design and normalization reasoning are available in [Database Design Documentation](docs/database-design.md).

## SQL CRUD Operations

The application supports all four required SQL operations through the user interface.

| SQL Operation | Application Function |
|---|---|
| SELECT | Browse movies, search the catalog, and retrieve personal libraries |
| INSERT | Register users, add movies to a library, and create ratings |
| UPDATE | Change watched status and update movie ratings |
| DELETE | Remove movies from a personal library |

All database operations are executed using direct SQL through Spring JdbcTemplate.

## Authentication and Security

The application implements:

- BCrypt password hashing.
- Session-based authentication.
- CSRF protection.
- Input validation.
- Unique username and email enforcement.
- Restricted database application permissions.
- Account isolation and library ownership verification.

Users can only access and modify their own personal library entries and ratings.

## Testing and Verification

### Database Verification

Run the following command while the Docker containers are running:

```bash
docker compose exec db psql -X -U movie_owner -d movie_library -f /project-db/verify.sql
```

The verification script checks table row counts, NULL values, database constraints, duplicate prevention, foreign keys, rating validation, watched history, and cascading deletion.

### Database Verification Results

The following results were recorded during final integration testing on December 7, 2026.

| Table | Initial Seed Rows | Verified Rows | Stored NULLs |
|---|---:|---:|---:|
| `app_user` | 16 | 22 | 0 |
| `genre` | 16 | 16 | 0 |
| `movie` | 18 | 18 | 0 |
| `library_entry` | 32 | 34 | 0 |
| `movie_rating` | 16 | 16 | 0 |
| **Total** | **98** | **106** | **0** |

All five tables satisfy the minimum requirement of 15 records per table. All tables contain zero nullable columns and zero stored NULL values.

The difference between initial seed counts and verified counts results from application usage and testing.

All database constraint verification checks passed.

### Automated API Testing

Python 3.9 or newer is required to execute the HTTP smoke tests.

Windows:

```powershell
py -3 tests/smoke.py --base http://127.0.0.1:8081
```

macOS/Linux:

```bash
python3 tests/smoke.py --base http://127.0.0.1:8081
```

### Automated Test Results

| Test Group | Result |
|---|---|
| Public catalog, search, filtering, and movie details | PASS |
| Registration, authentication, CSRF, and session management | PASS |
| Watchlist operations, duplicate prevention, and account isolation | PASS |
| Watched history, ratings, persistence, and deletion | PASS |
| Concurrent duplicate requests | PASS |

All five automated HTTP smoke-test groups passed during final integration testing.

### Manual End-to-End Testing

The following features were successfully tested through the integrated web interface:

| Test Case | Result |
|---|---|
| Homepage rendering | PASS |
| Movie browsing | PASS |
| Movie search | PASS |
| Movie details | PASS |
| User registration | PASS |
| User login | PASS |
| Add movie to personal library | PASS |
| View personal library | PASS |
| Mark movie as watched | PASS |
| Create and update ratings | PASS |
| Remove movie from library | PASS |
| Logout and login | PASS |
| Data persistence | PASS |
| Account isolation | PASS |

Two frontend issues involving homepage movie rendering and poster text overflow were identified and resolved during integration.

### Optional Browser Testing

Install Playwright in a Python virtual environment:

```bash
python -m pip install playwright
python -m playwright install chromium
```

Run the browser API-client test:

```bash
python tests/browser.py --base http://127.0.0.1:8081
```

Additional testing documentation is available in [Verification Documentation](docs/verification.md).

## Suggested Application Demonstration

1. Open the MovieBox homepage.
2. Browse the movie catalog.
3. Register a new user account.
4. Log in with the registered account.
5. Search for a movie.
6. View the movie details.
7. Add the movie to the personal watchlist.
8. Mark the movie as watched.
9. Assign a rating of four stars.
10. Update the rating to five stars.
11. Remove the movie from the library.
12. Log in with a second account to demonstrate account isolation.
13. Execute the database verification script.

This demonstration covers authentication, database persistence, account isolation, and all four SQL CRUD operations.

## Project Structure

```text
CS157A-Online-Movie-Library/
├── db/
│   ├── bootstrap.sql
│   ├── docker-init.sql
│   ├── schema.sql
│   ├── seed.sql
│   └── verify.sql
├── docs/
│   ├── API.md
│   ├── database-design.md
│   ├── erd.png
│   └── verification.md
├── src/
│   └── main/
│       ├── java/edu/sjsu/movies/
│       │   ├── auth/
│       │   ├── catalog/
│       │   ├── common/
│       │   ├── library/
│       │   └── MovieLibraryApplication.java
│       └── resources/
│           ├── static/
│           │   ├── css/
│           │   ├── js/
│           │   └── index.html
│           └── application.properties
├── tests/
│   ├── browser.py
│   └── smoke.py
├── .env.example
├── Dockerfile
├── compose.yaml
├── pom.xml
└── README.md
```

## Team Contributions

### Daniel Khant

- Designed and implemented the PostgreSQL database schema.
- Developed sample data and database verification scripts.
- Implemented Spring Boot REST APIs using direct SQL and JdbcTemplate.
- Developed authentication, authorization, and account isolation.
- Implemented movie catalog and personal library operations.
- Configured Docker deployment.
- Developed automated API tests and technical documentation.
- Integrated the frontend and backend.
- Resolved frontend rendering and styling issues.
- Performed final integration testing and merged the completed application into `main`.

### Juan Tehuintle

- Designed and implemented the MovieBox frontend.
- Developed the application layout and visual components.
- Implemented responsive HTML and CSS styling.
- Developed JavaScript-driven user interactions.
- Connected frontend features to the backend API.
- Implemented user-facing catalog, authentication, watchlist, watched history, and rating interfaces.

## Troubleshooting

### Application Does Not Start

Check the Docker container status and logs:

```bash
docker compose ps
docker compose logs db api
```

### Port Conflict

The Docker deployment uses host port `8081`, mapped to container port `8080`.

If port `8081` is unavailable, modify the host-side port mapping in `compose.yaml`.

### Database Password Issues

Changing a password in `.env` does not automatically update credentials in an existing PostgreSQL volume.

Ensure the configured passwords match the existing database credentials.

### Frontend Changes Are Not Visible

Rebuild the Docker image:

```bash
docker compose up --build -d
```

Perform a hard refresh in the browser.

## Additional Documentation

- [API Documentation](docs/API.md)
- [Database Design and BCNF](docs/database-design.md)
- [Entity-Relationship Diagram](docs/erd.png)
- [Testing and Verification](docs/verification.md)

## Project Status

The frontend and backend have been successfully integrated, tested, and deployed locally using Docker Compose. All final database verification checks and automated API smoke tests passed.

The complete application is available on the `main` branch.

Developed for CS 157A – Database Management Systems at San José State University, Fall 2026.