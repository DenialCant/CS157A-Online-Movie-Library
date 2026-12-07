package edu.sjsu.movies.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CatalogRepository {
    public static final String MOVIE_COLUMNS = """
            m.movie_id, m.title, m.release_date, m.duration_minutes, m.director,
            m.description, m.genre_id, g.name AS genre
            """;
    private static final String CATALOG = "SELECT " + MOVIE_COLUMNS + " FROM movie m JOIN genre g USING (genre_id) ";
    private final JdbcTemplate db;
    CatalogRepository(JdbcTemplate db) { this.db = db; }

    record Genre(long genreId, String name) {}

    List<Genre> genres() {
        return db.query("SELECT genre_id, name FROM genre ORDER BY name",
                (r, i) -> new Genre(r.getLong(1), r.getString(2)));
    }

    List<Movie> search(String q, Long genreId) {
        return db.query(CATALOG + """
                WHERE (strpos(lower(m.title), lower(?)) > 0 OR strpos(lower(m.director), lower(?)) > 0)
                  AND (CAST(? AS bigint) IS NULL OR m.genre_id = ?)
                ORDER BY m.title, m.movie_id
                """, (r, i) -> Movie.from(r), q, q, genreId, genreId);
    }

    public Optional<Movie> find(long id) {
        return db.query(CATALOG + "WHERE m.movie_id = ?", (r, i) -> Movie.from(r), id).stream().findFirst();
    }
}
