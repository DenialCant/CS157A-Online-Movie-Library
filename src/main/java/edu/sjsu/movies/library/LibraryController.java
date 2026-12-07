package edu.sjsu.movies.library;

import edu.sjsu.movies.auth.Member;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/library")
class LibraryController {
    record Addition(@NotNull @Positive Long movieId) {}
    record Rating(@NotNull @Min(1) @Max(5) Integer score) {}
    private final LibraryService library;
    LibraryController(LibraryService library) { this.library = library; }

    @GetMapping
    List<LibraryEntry> list(@AuthenticationPrincipal Member member, @RequestParam(required=false) LibraryStatus status) {
        return library.list(member.id(), status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    LibraryEntry add(@AuthenticationPrincipal Member member, @Valid @RequestBody Addition input) {
        return library.add(member.id(), input.movieId());
    }

    @PutMapping("/{movieId}/watched")
    LibraryEntry watch(@AuthenticationPrincipal Member member, @PathVariable long movieId) {
        return library.watch(member.id(), movieId);
    }

    @PutMapping("/{movieId}/rating")
    LibraryEntry rate(@AuthenticationPrincipal Member member, @PathVariable long movieId, @Valid @RequestBody Rating input) {
        return library.rate(member.id(), movieId, input.score());
    }

    @DeleteMapping("/{movieId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@AuthenticationPrincipal Member member, @PathVariable long movieId) {
        library.remove(member.id(), movieId);
    }
}
