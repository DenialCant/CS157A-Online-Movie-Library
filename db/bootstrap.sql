\set ON_ERROR_STOP on
-- Run once as the database owner in a new database.
\getenv app_password DB_PASSWORD
BEGIN;
CREATE ROLE movie_app LOGIN PASSWORD :'app_password';
\ir schema.sql
\ir seed.sql
GRANT USAGE ON SCHEMA public TO movie_app;
GRANT SELECT ON app_user, genre, movie, library_entry, movie_rating TO movie_app;
GRANT INSERT ON app_user, library_entry, movie_rating TO movie_app;
GRANT UPDATE (status, status_date) ON library_entry TO movie_app;
GRANT UPDATE (score) ON movie_rating TO movie_app;
GRANT DELETE ON library_entry, movie_rating TO movie_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO movie_app;
COMMIT;
