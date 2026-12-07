# Frontend API contract

Use relative paths such as `/api/movies` in frontend code. Choose the setup that matches how you run the pages.

| Frontend setup | How to connect |
|---|---|
| Pages served by Spring Boot in Docker | Put HTML, CSS and JavaScript under `src/main/resources/static/`, rebuild the API container, then open the page at `http://127.0.0.1:8081/<page>.html`. Import `/js/movie-api.js` directly. |
| Separate frontend development server | Serve a copy of `movie-api.js` at `/js/movie-api.js` on the frontend server. Configure that server to forward `/api` requests to `http://127.0.0.1:8081` when the backend runs in Docker. Preserve the full path, including `/api`. Open the page through the frontend server. |

If you run the JAR directly with its default port, use `http://127.0.0.1:8080` as the backend address. Both setups keep browser requests on the page's origin so the session cookie accompanies the API calls.

## Connect a page

```html
<script type="module">
  import { movieApi } from "/js/movie-api.js";
  const movies = await movieApi.movies({ q: "Cable" });
  document.querySelector("#result").textContent =
    movies.map(movie => movie.title).join(", ") || "No matches";
</script>
<p id="result"></p>
```

Call `await movieApi.register({firstName,lastName,username,email,password})` on registration. Then call `await movieApi.login(username,password)`, followed by `await movieApi.me()`. Use `movieApi.add(movieId)` to add a movie, then `movieApi.watch(movieId)` to mark it watched. To save or update a rating, pass both arguments, for example `await movieApi.rate(movieId, 4)`. To remove the entry, call `await movieApi.remove(movieId)`. Build the two personal pages with `library("WATCHLIST")` and `library("WATCHED")`. Re-fetch the relevant list after a mutation. On page reload, `me()` returns the current profile or throws an error with `status === 401`. Use `textContent` or framework escaping when displaying returned strings.

## Routes

| Method and route | Input | Success |
|---|---|---|
| GET /api/auth/csrf | None | 200 `{headerName,token}` |
| POST /api/auth/register | JSON `{firstName,lastName,username,email,password}` | 201 profile. Sign in separately. |
| POST /api/auth/login | Form-encoded `username` and `password` | 204, authenticated session cookie |
| GET /api/auth/me | Session | 200 profile |
| POST /api/auth/logout | Session and CSRF header | 204, session invalidated |
| GET /api/genres | None | 200 array of `{genreId,name}`, alphabetical |
| GET /api/movies | Optional `q`, `genreId` | 200 movie array sorted by title, then ID |
| GET /api/movies/{movieId} | Numeric catalog ID | 200 movie |
| GET /api/library | Session. Optional `status=WATCHLIST` or `WATCHED` | 200 entry array, newest addition date first |
| POST /api/library | Session, JSON `{"movieId":1}` | 201 entry |
| PUT /api/library/{movieId}/watched | Session, no body | 200 entry. Repeating preserves the viewing date. |
| PUT /api/library/{movieId}/rating | Session, JSON `{"score":4}` | 200 entry. Creates or replaces the score. |
| DELETE /api/library/{movieId} | Session, no body | 204. Removes the membership and any rating. |

All writes, including login and registration, need a CSRF header. The module obtains a token before each write. A custom client should GET `/api/auth/csrf`, keep its session cookie and send the returned token using its `headerName` (normally `X-CSRF-TOKEN`). Get a new token after login or logout. The HTTP-only session cookie expires after 30 minutes of inactivity on the server. The backend derives ownership from the signed-in account. Request bodies never include a user ID.

Names are required, up to 60 characters. Usernames accept 3–32 ASCII letters, digits or underscores. Email and username are stored lowercase and each must be unique. Passwords require at least 8 characters and at most 72 UTF-8 bytes. The stored password hash is excluded from every response. Search performs a literal, case-insensitive substring match against title and director. Both search and genre apply when supplied.

## Response examples

A movie appears by itself in the catalog and under `movie` in a library entry. These examples assume the first seed movie and an illustrative user account.

```json
{
  "movie": {
    "movieId": 1, "title": "The Last Cable Car", "releaseDate": "2010-01-15",
    "durationMinutes": 89, "director": "Mina Vale",
    "description": "A retired driver returns for the final run of a neighborhood cable car.",
    "genreId": 1, "genre": "Drama"
  },
  "status": "WATCHLIST", "dateAdded": "2026-12-06",
  "dateWatched": null, "personalRating": null
}
```

A watched entry retains `dateAdded` and supplies `dateWatched` as an ISO calendar date. Its `personalRating` is either null or an integer from 1 through 5. These JSON nulls express absent optional facts. Every stored column is required.

```json
{"userId":17,"firstName":"Casey","lastName":"Lee","username":"casey_lee","email":"casey@example.test"}
```

| Status | Frontend behavior |
|---|---|
| 400 | Show input validation feedback. Check field names, status spelling and rating range. |
| 401 | Show sign-in. A login failure returns the same message for unknown users and incorrect passwords. |
| 403 | Refresh the CSRF token and check the session cookie. |
| 404 | Catalog movie missing, or the current user has no such library entry. |
| 409 | Duplicate username/email, duplicate movie addition, or rating attempted before watching. |

For these application errors, read the JSON `message` field. Successful 204 responses have an empty body. The client throws an Error with `status` on unsuccessful HTTP responses. The catalog is read-only through the API. All four required SQL operations are available in the personal-library workflow.
