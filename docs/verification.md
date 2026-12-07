# Verification record · December 6, 2026

The delivered source compiled with Maven 3.9.11 and OpenJDK 21 targeting Java 17. The resulting Spring Boot 3.5.16 JAR ran against a freshly initialized PostgreSQL 17.12 instance using the restricted movie_app login and SCRAM password authentication. The tests sent actual requests to the embedded Tomcat server. No in-memory database or mocked repositories were used.

## Database results before API tests

| Application table | Seed rows | Rows with a stored NULL | Columns permitting NULL |
|---|---:|---:|---:|
| app_user | 16 | 0 | 0 |
| genre | 16 | 0 | 0 |
| movie | 18 | 0 | 0 |
| library_entry | 32 | 0 | 0 |
| movie_rating | 16 | 0 | 0 |

The owner-side verification script enumerated 26 primary-key, unique, foreign-key and check constraints. Its rollback-only probes confirmed that PostgreSQL rejects duplicate memberships, a missing referenced movie, an out-of-range rating, a rating on a watchlist entry, an attempt to reverse watched status, and a NULL first name. Removing a rated membership cascaded to its score. The same audit passed after the HTTP and browser tests, with 19 users because the tests created three accounts. BCNF is justified from the business dependencies in [the design notes](database-design.md).

## Application results

| Check | Observed outcome |
|---|---|
| Public browse, search and detail | Listed movies and genres, matched title and director, combined genre and title filters, treated a percent sign literally and returned 404 for a missing movie. |
| Registration and login | Created users, rejected a short password and duplicate normalized username/email, returned 401 for an incorrect password, rotated the session ID on login and returned the expected public profile. A direct SQL check found cost-12 BCrypt hashes for both HTTP test accounts. |
| CSRF and ownership | Missing CSRF headers returned 403. An anonymous library request returned 401. A second authenticated account could not see, watch, rate or delete the first account's membership. |
| Library CRUD | Inserted and listed a watchlist entry, updated the same membership to watched, preserved its dates on a repeated request, created and updated a score, and removed the membership. A fresh login retrieved the previously saved score. |
| Invalid operations | Rejected duplicate additions, rating before watching, ratings outside 1–5, fractional and missing scores, an unknown status, and a client-supplied userId. |
| Concurrent adds | Two simultaneous requests from one member for the same movie returned one 201 and one 409. |
| Browser integration | Chromium 156 imported the shipped JS module and exercised every client method against the running backend, including registration, cookie login, catalog, both library sections, rating, removal and logout. |
| Packaging | Maven produced a runnable JAR. Docker Compose 2.26.1 validated the service configuration with `docker compose config -q`. The native application and database were run here. The container images were not launched in this environment. |

The browser test covers the integration module that Juan can use. End-to-end testing of his final screens remains for frontend integration. To reproduce, follow the native or Compose instructions in the project README, then run `tests/smoke.py`, `db/verify.sql`, and optionally `tests/browser.py`. The HTTP checks need only Python's standard library; the browser check requires Playwright and Chromium.
