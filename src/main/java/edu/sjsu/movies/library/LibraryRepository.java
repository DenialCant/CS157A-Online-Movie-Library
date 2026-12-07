package edu.sjsu.movies.library;

import edu.sjsu.movies.catalog.CatalogRepository;
import edu.sjsu.movies.catalog.Movie;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class LibraryRepository {
    private final JdbcTemplate db;
    LibraryRepository(JdbcTemplate db) { this.db = db; }

    private static final String ENTRIES = "SELECT " + CatalogRepository.MOVIE_COLUMNS + """
            , e.status, e.date_added, e.status_date, r.score
            FROM library_entry e
            JOIN movie m ON m.movie_id = e.movie_id
            JOIN genre g ON g.genre_id = m.genre_id
            LEFT JOIN movie_rating r ON r.user_id = e.user_id AND r.movie_id = e.movie_id
            WHERE e.user_id = ?
            """;

    private LibraryEntry map(ResultSet r, int row) throws SQLException {
        var status = LibraryStatus.valueOf(r.getString("status"));
        LocalDate watched = status == LibraryStatus.WATCHED ? r.getObject("status_date", LocalDate.class) : null;
        return new LibraryEntry(Movie.from(r), status, r.getObject("date_added", LocalDate.class),
                watched, r.getObject("score", Integer.class));
    }

    List<LibraryEntry> list(long user, LibraryStatus status) {
        return db.query(ENTRIES + """
                AND (CAST(? AS text) IS NULL OR e.status = ?)
                ORDER BY e.date_added DESC, m.title, m.movie_id
                """, this::map, user, status == null ? null : status.name(), status == null ? null : status.name());
    }

    LibraryEntry get(long user, long movie) {
        return db.queryForObject(ENTRIES + " AND e.movie_id = ?", this::map, user, movie);
    }

    int add(long user, long movie) {
        return db.update("""
                INSERT INTO library_entry (user_id, movie_id, status) VALUES (?, ?, 'WATCHLIST')
                ON CONFLICT (user_id, movie_id) DO NOTHING
                """, user, movie);
    }

    Optional<LibraryStatus> lock(long user, long movie) {
        return db.query("SELECT status FROM library_entry WHERE user_id = ? AND movie_id = ? FOR UPDATE",
                (r, i) -> LibraryStatus.valueOf(r.getString(1)), user, movie).stream().findFirst();
    }

    void markWatched(long user, long movie) {
        db.update("UPDATE library_entry SET status = 'WATCHED', status_date = CURRENT_DATE WHERE user_id = ? AND movie_id = ?",
                user, movie);
    }

    void rate(long user, long movie, int score) {
        db.update("""
                INSERT INTO movie_rating (user_id, movie_id, score) VALUES (?, ?, ?)
                ON CONFLICT (user_id, movie_id) DO UPDATE SET score = EXCLUDED.score
                """, user, movie, score);
    }

    int remove(long user, long movie) {
        return db.update("DELETE FROM library_entry WHERE user_id = ? AND movie_id = ?", user, movie);
    }
}
