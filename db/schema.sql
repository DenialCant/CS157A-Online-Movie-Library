CREATE TABLE app_user (
    user_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name varchar(60) NOT NULL CHECK (btrim(first_name) <> ''),
    last_name varchar(60) NOT NULL CHECK (btrim(last_name) <> ''),
    username varchar(32) NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{3,32}$'),
    email varchar(254) NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND email <> ''),
    password_hash varchar(60) NOT NULL CHECK (length(password_hash) = 60)
);

CREATE TABLE genre (
    genre_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(60) NOT NULL UNIQUE CHECK (btrim(name) <> '')
);

CREATE TABLE movie (
    movie_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title varchar(160) NOT NULL CHECK (btrim(title) <> ''),
    release_date date NOT NULL,
    duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
    director varchar(120) NOT NULL CHECK (btrim(director) <> ''),
    description text NOT NULL CHECK (btrim(description) <> ''),
    genre_id bigint NOT NULL REFERENCES genre
);

CREATE TABLE library_entry (
    user_id bigint NOT NULL REFERENCES app_user ON DELETE CASCADE,
    movie_id bigint NOT NULL REFERENCES movie,
    status varchar(9) NOT NULL CHECK (status IN ('WATCHLIST', 'WATCHED')),
    date_added date NOT NULL DEFAULT CURRENT_DATE,
    status_date date NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (user_id, movie_id),
    CHECK (status_date >= date_added),
    CHECK (status <> 'WATCHLIST' OR status_date = date_added)
);

CREATE TABLE movie_rating (
    user_id bigint NOT NULL,
    movie_id bigint NOT NULL,
    score smallint NOT NULL CHECK (score BETWEEN 1 AND 5),
    PRIMARY KEY (user_id, movie_id),
    FOREIGN KEY (user_id, movie_id) REFERENCES library_entry ON DELETE CASCADE
);

-- Lock the parent while accepting a rating, including for direct SQL writers.
CREATE FUNCTION check_watched_rating() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM library_entry
                   WHERE user_id = NEW.user_id AND movie_id = NEW.movie_id
                     AND status = 'WATCHED' FOR UPDATE) THEN
        RAISE EXCEPTION 'A rating requires a watched library entry' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER watched_ratings_only BEFORE INSERT OR UPDATE ON movie_rating
    FOR EACH ROW EXECUTE FUNCTION check_watched_rating();

-- A watched entry retains its original viewing date until explicitly removed.
CREATE FUNCTION preserve_watched_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.status = 'WATCHED' AND
       (NEW.status <> OLD.status OR NEW.status_date <> OLD.status_date) THEN
        RAISE EXCEPTION 'Viewing history is final for this entry' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER keep_viewing_date BEFORE UPDATE ON library_entry
    FOR EACH ROW EXECUTE FUNCTION preserve_watched_history();
