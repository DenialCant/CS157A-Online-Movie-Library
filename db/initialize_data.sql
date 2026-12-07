-- Load deterministic fictional records into a freshly created schema.
-- Run db/verify.sql afterward to check every table has at least 15 non-NULL rows.
\set ON_ERROR_STOP on
\ir seed.sql
