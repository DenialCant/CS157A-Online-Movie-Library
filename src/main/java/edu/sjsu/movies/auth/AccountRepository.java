package edu.sjsu.movies.auth;

import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class AccountRepository {
    record Profile(long userId, String firstName, String lastName, String username, String email) {}
    record Login(long id, String username, String hash) {}

    private final JdbcTemplate db;
    AccountRepository(JdbcTemplate db) { this.db = db; }

    Optional<Login> findLogin(String username) {
        return db.query("SELECT user_id, username, password_hash FROM app_user WHERE username = ?",
                (r, i) -> new Login(r.getLong(1), r.getString(2), r.getString(3)), username)
                .stream().findFirst();
    }

    Profile profile(long id) {
        return db.queryForObject("SELECT user_id, first_name, last_name, username, email FROM app_user WHERE user_id = ?",
                (r, i) -> new Profile(r.getLong(1), r.getString(2), r.getString(3), r.getString(4), r.getString(5)), id);
    }

    long insert(String first, String last, String username, String email, String hash) {
        return db.queryForObject("""
                INSERT INTO app_user(first_name, last_name, username, email, password_hash)
                VALUES (?, ?, ?, ?, ?) RETURNING user_id
                """, Long.class, first, last, username, email, hash);
    }
}
