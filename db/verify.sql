\set ON_ERROR_STOP on
\pset pager off
-- Read-only audit plus rollback-only negative tests. Run as the database owner.
BEGIN;
DO $$
DECLARE
    t record;
    records bigint;
    missing bigint;
    nullable integer;
BEGIN
    IF (SELECT count(*) FROM information_schema.tables
        WHERE table_schema='public' AND table_type='BASE TABLE') <> 5 THEN
        RAISE EXCEPTION 'Expected five application tables in public';
    END IF;
    FOR t IN SELECT table_name FROM information_schema.tables
             WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY table_name LOOP
        EXECUTE format('SELECT count(*) FROM public.%I', t.table_name) INTO records;
        EXECUTE format('SELECT count(*) FROM public.%I r
            WHERE EXISTS (SELECT FROM jsonb_each(to_jsonb(r)) e WHERE e.value = ''null''::jsonb)', t.table_name)
            INTO missing;
        SELECT count(*) INTO nullable FROM information_schema.columns
        WHERE table_schema='public' AND table_name=t.table_name AND is_nullable='YES';
        RAISE NOTICE '%: % rows, % rows containing NULL, % nullable columns', t.table_name, records, missing, nullable;
        IF records < 15 OR missing <> 0 OR nullable <> 0 THEN RAISE EXCEPTION 'Audit failed for %', t.table_name; END IF;
    END LOOP;
    IF EXISTS (SELECT FROM movie_rating r JOIN library_entry e USING (user_id, movie_id) WHERE e.status <> 'WATCHED') THEN
        RAISE EXCEPTION 'Rating without watched status';
    END IF;
    IF has_table_privilege('movie_app','movie','INSERT') OR has_table_privilege('movie_app','movie','DELETE') THEN
        RAISE EXCEPTION 'Application role can modify the catalog';
    END IF;
END $$;

SELECT conrelid::regclass AS relation, conname AS constraint_name, pg_get_constraintdef(oid) AS definition
FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype IN ('p','u','f','c')
ORDER BY 1, 2;

-- The following fixtures are selected from the deterministic seed.
DO $$
BEGIN
    BEGIN INSERT INTO library_entry(user_id,movie_id,status) VALUES(1,1,'WATCHLIST');
        RAISE EXCEPTION 'Duplicate entry accepted'; EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN INSERT INTO library_entry(user_id,movie_id,status) VALUES(1,-1,'WATCHLIST');
        RAISE EXCEPTION 'Missing movie accepted'; EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN UPDATE movie_rating SET score=6 WHERE user_id=1 AND movie_id=1;
        RAISE EXCEPTION 'Out-of-range rating accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN INSERT INTO movie_rating VALUES(1,2,3);
        RAISE EXCEPTION 'Watchlist rating accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN UPDATE library_entry SET status='WATCHLIST',status_date=date_added WHERE user_id=1 AND movie_id=1;
        RAISE EXCEPTION 'Reversal accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN UPDATE app_user SET first_name=NULL WHERE user_id=1;
        RAISE EXCEPTION 'NULL accepted'; EXCEPTION WHEN not_null_violation THEN NULL; END;
    DELETE FROM library_entry WHERE user_id=1 AND movie_id=1;
    IF EXISTS (SELECT FROM movie_rating WHERE user_id=1 AND movie_id=1) THEN
        RAISE EXCEPTION 'Rating failed to cascade';
    END IF;
    RAISE NOTICE 'Duplicate, FK, range, watched-only, history, NOT NULL and cascade checks passed';
END $$;
ROLLBACK;
