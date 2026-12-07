// In-memory data for visual previews. Nothing is saved and no backend calls are made.
const catalog = [
  { movieId: 1, title: "The Last Cable Car", releaseDate: "2010-01-15", durationMinutes: 89, director: "Mina Vale", description: "A retired driver returns for the final run of a neighborhood cable car.", genreId: 1, genre: "Drama" },
  { movieId: 2, title: "Orbiting Home", releaseDate: "2022-06-03", durationMinutes: 118, director: "Ravi Chen", description: "Two astronauts discover that the long way home can change everything.", genreId: 2, genre: "Science Fiction" },
  { movieId: 3, title: "Sunday at Marigold", releaseDate: "2019-09-20", durationMinutes: 102, director: "Elena Brooks", description: "An unexpected reunion turns a quiet weekend into a new beginning.", genreId: 1, genre: "Drama" },
  { movieId: 4, title: "The Clockmaker's Map", releaseDate: "2024-02-09", durationMinutes: 111, director: "Jonah Park", description: "A curious apprentice follows a map hidden inside an old clock.", genreId: 3, genre: "Adventure" },
  { movieId: 5, title: "Night Shift at the Museum", releaseDate: "2021-10-29", durationMinutes: 96, director: "Amara Lewis", description: "When the doors close, one night guard finds the exhibits have plans of their own.", genreId: 4, genre: "Comedy" },
  { movieId: 6, title: "Blue Hour", releaseDate: "2017-04-14", durationMinutes: 124, director: "Sofia Alvarez", description: "A photographer returns to the coast and reconnects with the people she left behind.", genreId: 5, genre: "Romance" },
  { movieId: 7, title: "Small Town Signals", releaseDate: "2023-08-11", durationMinutes: 107, director: "Theo Martin", description: "A late-night radio host receives a call that changes the whole town.", genreId: 6, genre: "Mystery" },
  { movieId: 8, title: "Paper Planets", releaseDate: "2020-12-04", durationMinutes: 99, director: "Nia Patel", description: "A young inventor builds a cardboard universe to help her little brother dream bigger.", genreId: 2, genre: "Science Fiction" }
];
const genres = [...new Map(catalog.map(movie => [movie.genreId, { genreId: movie.genreId, name: movie.genre }])).values()];
let profile = { userId: 1, firstName: "Jordan", lastName: "Lee", username: "jordan_lee", email: "jordan@example.test" };
let entries = [
  { movie: catalog[1], status: "WATCHED", dateAdded: "2026-11-20", dateWatched: "2026-11-25", personalRating: 5 },
  { movie: catalog[3], status: "WATCHLIST", dateAdded: "2026-11-27", dateWatched: null, personalRating: null },
  { movie: catalog[5], status: "WATCHED", dateAdded: "2026-12-01", dateWatched: "2026-12-02", personalRating: 4 }
];
const fail = (message, status) => { const error = new Error(message); error.status = status; throw error; };
const requireProfile = () => { if (!profile) fail("Please sign in to access your library.", 401); };

export const previewApi = {
  async register(fields) { profile = { userId: 2, firstName: fields.firstName, lastName: fields.lastName, username: fields.username, email: fields.email }; return profile; },
  async login(username) { profile = { userId: 2, firstName: username || "Preview", lastName: "Member", username, email: "preview@example.test" }; },
  async logout() { profile = null; },
  async me() { if (!profile) fail("Not signed in.", 401); return profile; },
  async genres() { return genres; },
  async movies({ q = "", genreId } = {}) {
    const query = q.trim().toLowerCase();
    return catalog.filter(movie => (!query || `${movie.title} ${movie.director}`.toLowerCase().includes(query)) && (genreId == null || String(movie.genreId) === String(genreId)));
  },
  async movie(id) { const movie = catalog.find(item => String(item.movieId) === String(id)); return movie || fail("Movie not found.", 404); },
  async library(status) { requireProfile(); return entries.filter(entry => !status || entry.status === status).map(entry => ({ ...entry })); },
  async add(movieId) { requireProfile(); const movie = catalog.find(item => item.movieId === Number(movieId)); if (!movie) fail("Movie not found.", 404); if (entries.some(entry => entry.movie.movieId === movie.movieId)) fail("This movie is already in your library.", 409); entries.unshift({ movie, status: "WATCHLIST", dateAdded: new Date().toISOString().slice(0, 10), dateWatched: null, personalRating: null }); },
  async watch(movieId) { requireProfile(); const entry = entries.find(item => item.movie.movieId === Number(movieId)); if (!entry) fail("Library entry not found.", 404); entry.status = "WATCHED"; entry.dateWatched ||= new Date().toISOString().slice(0, 10); return entry; },
  async rate(movieId, score) { requireProfile(); const entry = entries.find(item => item.movie.movieId === Number(movieId)); if (!entry) fail("Library entry not found.", 404); if (entry.status !== "WATCHED") fail("Mark the movie watched before rating it.", 409); entry.personalRating = Number(score); return entry; },
  async remove(movieId) { requireProfile(); entries = entries.filter(item => item.movie.movieId !== Number(movieId)); }
};
