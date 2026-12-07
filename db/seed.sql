-- Original fictional catalog and illustrative people. Run once in an empty schema.
INSERT INTO genre (name) VALUES
    ('Drama'),
    ('Science Fiction'),
    ('Mystery'),
    ('Romance'),
    ('Comedy'),
    ('Adventure'),
    ('Thriller'),
    ('Western'),
    ('Animation'),
    ('Sports'),
    ('Documentary'),
    ('Fantasy'),
    ('Horror'),
    ('Musical'),
    ('Action'),
    ('Family');
INSERT INTO app_user (first_name, last_name, username, email, password_hash) VALUES
    ('Mina', 'Lee', 'mina_lee', 'mina_lee@example.test', '$2b$12$qsksXo373zDZxF/zxmqCYOV3aiM5.nolPDFMq2KrNLvZI2y/jDUjS'),
    ('Ravi', 'Shah', 'ravi_shah', 'ravi_shah@example.test', '$2b$12$up4PT0liBsL.pxI7ospBBuk5KyLyrT1mIqaoEZ9/4IUczQCIpfwmW'),
    ('Imani', 'Cole', 'imani_cole', 'imani_cole@example.test', '$2b$12$Pj7k4WADJJWE2XP7hakQ8OSnoEZTeQhwrvUIkT97DbQGybxqyAwb2'),
    ('Leo', 'Flores', 'leo_flores', 'leo_flores@example.test', '$2b$12$IWfnvNWKLYJkTpJX1W3c1Owgo1ii.LsXdgc6wM6rg.dLsoEHCIr/O'),
    ('Ada', 'Chen', 'ada_chen', 'ada_chen@example.test', '$2b$12$CbXd8P52NUwPSZ5EqBmwZ.WhoCorxMY62uqED2DjwfhAFh8aGbQHu'),
    ('Ezra', 'Park', 'ezra_park', 'ezra_park@example.test', '$2b$12$dY/UX3DElqiHRj4Ed/WLNeaSaWCAnlZtXwkuWA3d.DCVcQXMEzlTW'),
    ('Nora', 'Diaz', 'nora_diaz', 'nora_diaz@example.test', '$2b$12$e6stqsetXhmZM0FbRphK5eLg6oswtn/gy1n8YNsP/4LCc5mdltxZ2'),
    ('Theo', 'Khan', 'theo_khan', 'theo_khan@example.test', '$2b$12$p.bR1StxTGuNyHhK/so4RejF.m/SY2a2.LHMB9zTEVXb4QAF2qSEy'),
    ('Luz', 'Reed', 'luz_reed', 'luz_reed@example.test', '$2b$12$nstizFTLxZZo.gm8GfXNA.8F/g.vRk6G8zeScGk1p.uESoJdQ.v2O'),
    ('Sana', 'Ali', 'sana_ali', 'sana_ali@example.test', '$2b$12$fXawKcNT4SrNchHG7H3QqeiHXjsWHyrkJASKB5CkSp5oTntyQDBqa'),
    ('Hugo', 'Ng', 'hugo_ng', 'hugo_ng@example.test', '$2b$12$bdZyvDIwwci/eWfPqSGG7OIAxkrnAVfHWdJBHAcMznkKG6aTUnaLK'),
    ('Iris', 'King', 'iris_king', 'iris_king@example.test', '$2b$12$u5Hix48UwYH9s56zq4VZvOZR9rlbAtB1bw9yAAPeCmLczYiCHBeKO'),
    ('Noah', 'Tran', 'noah_tran', 'noah_tran@example.test', '$2b$12$w7vkb7U2OFDisiv/prWpluEzrheRnnrJMf5mJ2jXJY3aFFsv6WVxW'),
    ('Juno', 'Ross', 'juno_ross', 'juno_ross@example.test', '$2b$12$JyaMWFxGfn7dyzNtOzBDh.M7Vvwuxhi/VY9ebN6Njd9K8ogOosBba'),
    ('Tariq', 'Lin', 'tariq_lin', 'tariq_lin@example.test', '$2b$12$9MjlJoBiBX0ot1pERYmT3O0z0EhYHhUydxS5fJhXqnLZPC1qcMJ5C'),
    ('Ava', 'Wu', 'ava_wu', 'ava_wu@example.test', '$2b$12$Z.7fYAJ8ZXFhSWXAR6MN6OscS1TKAzrQFrSJRqH1TXnXk2NGfbN1a');
INSERT INTO movie (title, release_date, duration_minutes, director, description, genre_id) VALUES
    ('The Last Cable Car', '2010-01-15', '89', 'Mina Vale', 'A retired driver returns for the final run of a neighborhood cable car.', '1'),
    ('Orbit Window', '2011-02-15', '92', 'Ravi Vale', 'A mechanic on an orbital station hears a message from an abandoned satellite.', '2'),
    ('Paper Lantern Alley', '2012-03-15', '95', 'Imani Vale', 'A missing lantern sends two siblings through a market after closing.', '3'),
    ('Meet at Platform Six', '2013-04-15', '98', 'Leo Vale', 'Two commuters trade drawings at a station scheduled for demolition.', '4'),
    ('The Left Shoe Club', '2014-05-15', '101', 'Ada Vale', 'Three neighbors open a lost-and-found shop for single shoes.', '5'),
    ('Coastline Relay', '2015-06-15', '104', 'Ezra Vale', 'A relay team carries a handwritten letter along the California coast.', '6'),
    ('Glasshouse Echo', '2016-07-15', '107', 'Nora Vale', 'A botanist discovers someone has been changing the greenhouse recordings.', '7'),
    ('Beyond the Salt Road', '2017-08-15', '110', 'Theo Vale', 'A traveling surveyor must choose a route across disputed ranch land.', '8'),
    ('Chalk Moon', '2018-09-15', '113', 'Luz Vale', 'A chalk drawing travels between classrooms in search of its artist.', '9'),
    ('Fourth Quarter Rain', '2019-10-15', '116', 'Sana Vale', 'A small-town team prepares for its last game in an outdoor arena.', '10'),
    ('Rooms of Sound', '2020-11-15', '119', 'Hugo Vale', 'Field recordists collect the changing sounds of neighborhood gathering places.', '11'),
    ('Ember Ledger', '2021-12-15', '122', 'Iris Vale', 'An apprentice finds a ledger that remembers every fire in the city.', '12'),
    ('Basement Frequency', '2022-01-15', '125', 'Noah Vale', 'A repair technician hears footsteps on a disconnected intercom.', '13'),
    ('Seven Beats Home', '2023-02-15', '128', 'Juno Vale', 'A drummer rebuilds a community band for the annual street parade.', '14'),
    ('Bridge at Daybreak', '2010-03-15', '131', 'Tariq Vale', 'Two couriers race to deliver the key to a raised drawbridge.', '15'),
    ('Map of Small Things', '2011-04-15', '134', 'Ava Vale', 'A child maps the tiny landmarks of a new neighborhood.', '16'),
    ('Winter Projection', '2012-05-15', '137', 'Mina Vale', 'A projectionist hosts one last screening during an unexpected snowstorm.', '1'),
    ('Signal in the Reeds', '2013-06-15', '140', 'Ravi Vale', 'A naturalist follows unexplained radio beacons along a marsh trail.', '3');

INSERT INTO library_entry (user_id, movie_id, status, date_added, status_date)
SELECT user_id, user_id, 'WATCHED', DATE '2026-10-01', DATE '2026-10-03'
FROM app_user;

INSERT INTO library_entry (user_id, movie_id, status, date_added, status_date)
SELECT user_id, user_id + 1, 'WATCHLIST', DATE '2026-10-02', DATE '2026-10-02'
FROM app_user;

INSERT INTO movie_rating (user_id, movie_id, score)
SELECT user_id, movie_id, 1 + ((user_id - 1) % 5)
FROM library_entry WHERE status = 'WATCHED';
