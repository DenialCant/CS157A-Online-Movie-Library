package edu.sjsu.movies.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
class AuthController {
    record Registration(@NotBlank @Size(max=60) String firstName,
                        @NotBlank @Size(max=60) String lastName,
                        @NotNull @Pattern(regexp="[A-Za-z0-9_]{3,32}") String username,
                        @NotBlank @Email @Size(max=254) String email,
                        @NotBlank @Size(min=8, max=72) String password) {}

    private final AccountService accounts;
    AuthController(AccountService accounts) { this.accounts = accounts; }

    @GetMapping("/csrf")
    Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    AccountRepository.Profile register(@Valid @RequestBody Registration input) {
        return accounts.register(input);
    }

    @GetMapping("/me")
    AccountRepository.Profile me(@AuthenticationPrincipal Member member) {
        return accounts.profile(member.id());
    }
}
