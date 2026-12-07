package edu.sjsu.movies.auth;

import java.util.List;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

public class Member extends User {
    private final long id;

    Member(AccountRepository.Login account) {
        super(account.username(), account.hash(), List.of(new SimpleGrantedAuthority("ROLE_MEMBER")));
        id = account.id();
    }

    public long id() { return id; }
}
