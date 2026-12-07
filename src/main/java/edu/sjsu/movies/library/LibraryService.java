package edu.sjsu.movies.library;

import edu.sjsu.movies.catalog.CatalogRepository;
import edu.sjsu.movies.common.ApiError;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class LibraryService {
    private final CatalogRepository movies;
    private final LibraryRepository library;
    LibraryService(CatalogRepository movies, LibraryRepository library) {
        this.movies = movies;
        this.library = library;
    }

    List<LibraryEntry> list(long user, LibraryStatus status) { return library.list(user, status); }

    @Transactional
    public LibraryEntry add(long user, long movie) {
        if (movies.find(movie).isEmpty()) throw new ApiError(HttpStatus.NOT_FOUND, "Movie not found.");
        if (library.add(user, movie) == 0) throw new ApiError(HttpStatus.CONFLICT, "Movie is already in your library.");
        return library.get(user, movie);
    }

    @Transactional
    public LibraryEntry watch(long user, long movie) {
        if (library.lock(user, movie).orElseThrow(LibraryService::missing) == LibraryStatus.WATCHLIST) {
            library.markWatched(user, movie);
        }
        return library.get(user, movie);
    }

    @Transactional
    public LibraryEntry rate(long user, long movie, int score) {
        if (library.lock(user, movie).orElseThrow(LibraryService::missing) != LibraryStatus.WATCHED) {
            throw new ApiError(HttpStatus.CONFLICT, "Mark this movie watched before rating it.");
        }
        library.rate(user, movie, score);
        return library.get(user, movie);
    }

    void remove(long user, long movie) {
        if (library.remove(user, movie) == 0) throw missing();
    }

    private static ApiError missing() { return new ApiError(HttpStatus.NOT_FOUND, "Movie is not in your library."); }
}
