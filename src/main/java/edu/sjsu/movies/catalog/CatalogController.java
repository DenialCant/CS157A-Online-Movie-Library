package edu.sjsu.movies.catalog;

import edu.sjsu.movies.common.ApiError;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class CatalogController {
    private final CatalogRepository catalog;
    CatalogController(CatalogRepository catalog) { this.catalog = catalog; }

    @GetMapping("/genres")
    List<CatalogRepository.Genre> genres() { return catalog.genres(); }

    @GetMapping("/movies")
    List<Movie> search(@RequestParam(defaultValue="") String q, @RequestParam(required=false) Long genreId) {
        return catalog.search(q.strip(), genreId);
    }

    @GetMapping("/movies/{movieId}")
    Movie detail(@PathVariable long movieId) {
        return catalog.find(movieId).orElseThrow(() -> new ApiError(HttpStatus.NOT_FOUND, "Movie not found."));
    }
}
