package edu.sjsu.movies.catalog;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;

public record Movie(long movieId, String title, LocalDate releaseDate, int durationMinutes,
                    String director, String description, long genreId, String genre) {
    public static Movie from(ResultSet r) throws SQLException {
        return new Movie(r.getLong("movie_id"), r.getString("title"), r.getObject("release_date", LocalDate.class),
                r.getInt("duration_minutes"), r.getString("director"), r.getString("description"),
                r.getLong("genre_id"), r.getString("genre"));
    }
}
