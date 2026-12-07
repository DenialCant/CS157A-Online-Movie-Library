package edu.sjsu.movies.auth;

import edu.sjsu.movies.common.ApiError;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
class AccountService implements UserDetailsService {
    private final AccountRepository accounts;
    private final PasswordEncoder passwords;

    AccountService(AccountRepository accounts, PasswordEncoder passwords) {
        this.accounts = accounts;
        this.passwords = passwords;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        return accounts.findLogin(username.strip().toLowerCase(Locale.ROOT)).map(Member::new)
                .orElseThrow(() -> new UsernameNotFoundException("Invalid credentials."));
    }

    AccountRepository.Profile register(AuthController.Registration input) {
        if (input.password().getBytes(StandardCharsets.UTF_8).length > 72 || input.password().indexOf(0) >= 0) {
            throw new ApiError(HttpStatus.BAD_REQUEST, "Password must fit in 72 UTF-8 bytes and contain no NUL character.");
        }
        try {
            long id = accounts.insert(input.firstName().strip(), input.lastName().strip(),
                    input.username().toLowerCase(Locale.ROOT), input.email().toLowerCase(Locale.ROOT),
                    passwords.encode(input.password()));
            return accounts.profile(id);
        } catch (DuplicateKeyException e) {
            throw new ApiError(HttpStatus.CONFLICT, "Username or email is already registered.");
        }
    }

    AccountRepository.Profile profile(long id) { return accounts.profile(id); }
}
