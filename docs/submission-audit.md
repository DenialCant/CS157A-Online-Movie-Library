# Submission rubric audit

This audit is for the `integration` branch and the final-project requirements provided by the team. It distinguishes files and features already present from evidence that still needs to be produced for submission.

## Current project evidence

| Rubric area | Evidence in this branch | Status |
|---|---|---|
| Final report (22 points) | Database, architecture, API, README, and verification notes are available in `docs/` and `README.md`. | **Not submission-complete:** no 5–10 page PDF report is included. Add the title page, both members' names/IDs/emails, requirements, architecture, schema/BCNF, implementation, actual test results, challenges, conclusion, and appendices. |
| Code organization and README (3) | Spring Boot packages are grouped by auth, catalog, library, and common concerns; SQL, tests, docs, and static frontend have separate directories. README has setup, configuration, and run instructions. | Present. |
| Application functionality / database operations (6) | REST API, Spring Security sessions, JDBC repositories, and PostgreSQL support catalog SELECT, library INSERT/SELECT/UPDATE/DELETE, and rating INSERT/UPDATE. | Present in code. Re-run end-to-end checks on this combined branch before claiming current test results. |
| Database schema (3) | `db/schema.sql` defines five tables, primary/foreign keys, uniqueness, CHECK constraints, NOT NULL columns, and triggers. `db/create_schema.sql` is the rubric-named entry point. | Present. |
| Database initialization (3) | `db/seed.sql` has 16 users, 16 genres, 18 movies, 32 library entries, and 16 ratings. `db/initialize_data.sql` is the rubric-named entry point. `db/verify.sql` checks every table has at least 15 rows, no stored NULLs, and no nullable columns. | Meets row-count design; rerun verification on the final combined branch. |
| Error handling, comments, configuration (2) | API errors use structured messages/statuses; validation and JDBC parameter binding are implemented; database credentials are environment-configured; SQL and code contain comments. | Present. |
| Git history / checkpoints (4) | History includes initial project, schema/seed/constraint checks, API/auth/Docker implementation, API tests/design notes, and frontend integration commits. | Present; retain the branch history when submitting. |
| Individual contribution evidence (2) | Existing commits show separate backend and frontend contributions by the two team members. | Present in Git history; include a short contribution summary in the report and ensure each member submits the repository/history individually as required. |

## Remaining submission checklist

- [ ] Produce and review a 5–10 page PDF report; no report PDF is currently in the repository.
- [ ] Add each member's email address and confirm both student IDs on the report title page.
- [ ] Insert the schema diagram and BCNF relations into the report; cite `docs/database-design.md` and `docs/erd.png`.
- [ ] Include actual final-branch test cases/results and sample-data counts; do not copy old verification results as if they were rerun on this branch.
- [ ] Include schema SQL and representative SELECT, INSERT, UPDATE, and DELETE statements in the report appendix.
- [ ] Run `db/create_schema.sql`, `db/initialize_data.sql`, and `db/verify.sql` on a fresh database, then run `tests/smoke.py`; optionally run `tests/browser.py` against the integrated pages.
- [ ] Keep the PDF within 5–10 pages and have each member submit the required artifacts/history individually.

The earlier `docs/verification.md` records backend-branch results, not new results for the integrated frontend branch. Docker Desktop was paused when this audit was prepared, so those final-branch checks remain pending.
