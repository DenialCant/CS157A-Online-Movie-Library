# CS 157A · Online Movie Library

Spring Boot 3.5.16 REST backend for Daniel Khant and Juan Tehuintle's Online Movie Library. PostgreSQL stores the catalog and personal libraries. Spring JdbcTemplate executes SQL directly. The backend supports registration, login, catalog search, watchlists, watched history, and personal ratings.

## Start with Docker Desktop or Docker Compose v2

1. Open a terminal in the repository folder containing `compose.yaml`. For a fresh checkout of the backend branch, run `git clone -b integration https://github.com/DenialCant/CS157A-Online-Movie-Library.git`, then `cd CS157A-Online-Movie-Library`.
2. Copy `.env.example` to `.env`. Use `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` on macOS/Linux. Edit `.env` and enter two different locally chosen passwords for `DB_PASSWORD` and `DB_OWNER_PASSWORD`. Long random alphanumeric values avoid shell or Compose interpolation issues.
3. Run these commands. The initial build needs internet access for images and Maven dependencies.

```sh
docker compose up --build -d
docker compose logs -f api
```

When the log shows that the application started, press Ctrl+C to leave the log view. Open [MovieBox](http://127.0.0.1:8081/) for the UI or [the movie catalog API](http://127.0.0.1:8081/api/movies) for JSON. A fresh database seeds 18 catalog movies. The UI integration contract is in [docs/API.md](docs/API.md). A new account begins with an empty personal library.

```sh
docker compose exec db psql -X -U movie_owner -d movie_library -f /project-db/verify.sql
docker compose stop
docker compose start
```

The database uses a named volume. Bootstrap runs on its first initialization. Changing a password in `.env` alone does not rotate the password in an existing volume. Check `docker compose logs db api` if startup fails. The database port is private to Compose. Compose forwards host address `127.0.0.1:8081` to Spring Boot on container port `8080`. A frontend dev server can proxy `/api` to `http://127.0.0.1:8081`. To run on another host port, edit the host side of the `ports` mapping.

## Native PostgreSQL and Java

Use PostgreSQL 17 with its `psql` and `createdb` tools, and Java 17 or newer. To run from a Git checkout, install Maven 3.9+ and a JDK (17 or newer). These commands assume a local PostgreSQL administrative login named `postgres`, the default port 5432, a fresh database, and an unused cluster role name `movie_app`. Substitute your own administrative login if necessary. The bootstrap uses that login to create a restricted application role. For an existing installation of this project, skip database creation and bootstrap, and use its configured role password.

**Windows PowerShell**

```powershell
$env:DB_PASSWORD = Read-Host "Choose a local movie_app password" -MaskInput
createdb -h localhost -U postgres movie_library
psql -X -h localhost -U postgres -d movie_library -f db/bootstrap.sql
psql -X -h localhost -U postgres -d movie_library -f db/verify.sql
mvn clean package
java -jar target/online-movie-library-1.0.0.jar
```

`-MaskInput` requires PowerShell 7.1+. In Windows PowerShell 5.1 use `$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential('', (Read-Host "Choose a local movie_app password" -AsSecureString))).Password`. If the PostgreSQL commands are unavailable, add the installation's `bin` directory to PATH, then reopen the terminal. A password prompt from psql is for your administrative login.

**macOS/Linux, Bash**

```bash
read -rsp 'Choose a local movie_app password: ' DB_PASSWORD
echo
export DB_PASSWORD
createdb -h localhost -U postgres movie_library
psql -X -h localhost -U postgres -d movie_library -f db/bootstrap.sql
psql -X -h localhost -U postgres -d movie_library -f db/verify.sql
mvn clean package
java -jar target/online-movie-library-1.0.0.jar
```

The native JAR reads environment variables from the shell. The default JDBC URL is `jdbc:postgresql://localhost:5432/movie_library` and the default user is `movie_app`. Override with `DB_URL` and `DB_USER` if your PostgreSQL instance differs. The native API defaults to `http://127.0.0.1:8080`. Set `PORT` to change it. Native Java does not load Compose’s `.env` file automatically. The default cookie settings support local HTTP. For an HTTPS deployment, set `COOKIE_SECURE=true`.

## Test and demonstrate

With the server running, use another terminal in the project folder. The HTTP tests use Python 3.9+ and its standard library.

```sh
python3 tests/smoke.py --base http://127.0.0.1:8081
```

On Windows with Docker, run:

```powershell
py -3 tests/smoke.py --base http://127.0.0.1:8081
```

For native Java on its default port, use `--base http://127.0.0.1:8080` for the HTTP and browser tests. The test creates two uniquely named accounts and removes their library entries before exiting. Run `db/verify.sql` on the unmodified seed for the original report counts. Its negative tests use seed fixtures and roll back. It is intended for the local course database.

An optional browser test exercises the same JavaScript module Juan can import. In a Python virtual environment run:

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py --base http://127.0.0.1:8081
```

This creates one additional test account. See [verification results](docs/verification.md) for the checks performed on the delivered build.

On Windows, the Docker deployment returned 18 movies, passed the database verification script, and passed all five HTTP smoke-test groups. The initial database contained 16 users, 16 genres, 18 movies, 32 library entries, and 16 ratings. All five tables had zero nullable columns and zero stored NULLs.

**Suggested demo.** Register, log in, find “Cable”, add the movie, mark it watched, assign 4 stars, change to 5, then remove it. Show the library table before and after marking watched to demonstrate UPDATE on the same composite key. A second signed-in account has an independent library.

## Project map

| Path | Contents |
|---|---|
| src/main/java/edu/sjsu/movies | Spring Boot entry point, authentication, catalog, personal library, error handling |
| src/main/resources/static/js/movie-api.js | Browser client that manages JSON, form login, cookies and CSRF |
| db/ | Transactional bootstrap, schema, seed, verification and Compose initialization |
| tests/ | HTTP and browser acceptance tests |
| docs/API.md | Routes, status codes, example payloads and frontend integration |
| docs/database-design.md, docs/erd.png | ER diagram, BCNF reasoning, constraints and implementation decisions |
| docs/verification.md | Verified results and test scope |

## Integrated frontend

The pages are static files under `src/main/resources/static/` and call the same-origin REST API. For an offline visual preview, run `python3 -m http.server 8000 --directory src/main/resources/static` and open `http://127.0.0.1:8000/?preview=1`; preview changes are held in memory only.

Run `python3 tests/frontend.py --base http://127.0.0.1:8081` for an end-to-end Chromium flow through registration, sign-in, catalog, watchlist, watched status, rating, removal, and sign-out. It creates a test account. See `docs/submission-audit.md` for rubric coverage and current verification results.
