# Database design and report notes

## Three tiers

Juan's browser pages call the REST API through a small JavaScript module. Spring MVC controllers bind and validate input, Spring Security authenticates the session, and the account and library services apply the business rules. JDBC repositories issue parameterized SQL. PostgreSQL stores all catalog, account and library data. Catalog reads require no additional business logic and go directly from the controller to the catalog repository. The browser never connects to PostgreSQL.

![Entity relationship diagram with keys and relationship multiplicities](erd.png)

A user and a movie can each appear in zero or more library entries. Each entry belongs to exactly one user and references exactly one movie. Each movie has one primary genre. Each entry can have zero or one rating, which requires watched status. The two starred FK fields in movie_rating form one composite foreign key to library_entry.

## Normalization argument

BCNF requires that the determinant of each nontrivial functional dependency be a superkey. The table below states the business assumptions used for this design. A sample data scan alone cannot prove BCNF.

| Relation | Candidate keys | Functional dependencies and rationale |
|---|---|---|
| app_user | user_id, username, email (each individually) | Each identifies one user and determines all profile fields and the hash. First and last names need not be unique. |
| genre | genre_id, name (each individually) | Each determines the other. Genre names are controlled seed values. |
| movie | movie_id | The ID determines title, release date, duration, director, description and primary genre ID. Remakes and films with the same title or director are allowed. |
| library_entry | (user_id, movie_id) | Only the pair determines status, date_added and status_date. Neither user nor movie alone determines entry state. The date ordering rule is a constraint, not a dependency between date columns. |
| movie_rating | (user_id, movie_id) | The pair determines the score. Either a user or a movie can participate in many ratings. |

Under these rules every listed nontrivial determinant is a candidate key. Genre labels are stored once. The design assumes one credited director string and one primary genre per movie. It does not attempt to model a separate person record or multiple credits.

## Decisions for the final report

| Decision | Implementation and reason |
|---|---|
| Replace UserMovieID with a composite primary key | A member can add a given movie once. The database enforces this rule even when two requests arrive together. |
| Keep date_added and status_date | A new entry uses its addition date as the date it entered WATCHLIST. Marking it WATCHED updates the same row with the database's current date. The API exposes status_date as dateWatched only when watched. A repeated request preserves the original date. |
| Store ratings separately | Missing rating means no movie_rating row. A watched movie may remain unrated indefinitely. An integer check enforces the 1–5 scale. A database trigger verifies watched status. |
| Allow one-way watched transition | The app retains the watched entry and its viewing date. A database trigger prevents reversing that state or changing its date. Explicitly removing a library entry deletes its rating by foreign-key cascade. |
| Register and log in separately | Registration creates a profile with a BCrypt hash, cost 12. Spring Security handles login, session rotation and logout. The servlet session is held in memory. A restart requires signing in again. |
| Bind actions to the authenticated user | The server takes the user ID from the principal. Every personal query uses it alongside any movie ID. JDBC parameters carry user-supplied values. |
| Use local seed data | The reproducible fictional catalog has 16 genres and 18 movies. Sixteen illustrative users each have one watchlist item and one rated watched item. Seed hashes were generated from independent random passwords whose plaintext was discarded. Register an account for the demo. |
| Separate owner and runtime database roles | The owner initializes and verifies tables. The application role reads catalog data and has the write privileges used by the personal-library and registration flows. No database password is stored in source. |
| Use framework sessions and five application tables | Sessions require no extra course table. Each of the five stored relations meets the row and non-null requirements on a fresh installation. No API key or ORM is needed. |

## SQL evidence for the demonstration

| Operation | Demo action | SQL location |
|---|---|---|
| SELECT | Browse by title or genre, or open either personal section | CatalogRepository.search and LibraryRepository.list |
| INSERT | Add a movie to a watchlist | LibraryRepository.add |
| UPDATE | Mark the entry watched while keeping its keys and date_added | LibraryRepository.markWatched |
| INSERT or UPDATE | Give a watched movie a score, then change the score | LibraryRepository.rate, using PostgreSQL ON CONFLICT |
| DELETE | Remove a movie from the signed-in member’s library | LibraryRepository.remove and the rating foreign key |

Multi-statement membership mutations run in Spring transactions. Watching and rating lock the member's entry before reading its state. The unique composite key serializes competing adds. Deleting another user's ID cannot reach their membership because the active user's ID is part of the SQL predicate.

For a live SQL view, run the following as the database owner before and after the frontend actions, replacing the quoted username with your registered demo username.

```sql
SELECT u.username, m.title, e.status, e.date_added, e.status_date, r.score
FROM app_user u
JOIN library_entry e USING (user_id)
JOIN movie m USING (movie_id)
LEFT JOIN movie_rating r ON (r.user_id, r.movie_id) = (e.user_id, e.movie_id)
WHERE u.username = 'your_demo_username'
ORDER BY m.title;
```

An outer join may display an empty score for an unrated entry. Verification checks stored base-table columns directly. The SQL schema, seed and verification scripts are in `db/`.
