package edu.sjsu.movies.library;

import edu.sjsu.movies.catalog.Movie;
import java.time.LocalDate;

record LibraryEntry(Movie movie, LibraryStatus status, LocalDate dateAdded, LocalDate dateWatched, Integer personalRating) {}
