// Browser ES module. Import from /js/movie-api.js on the backend origin.
async function request(method, path, body) {
  const headers = new Headers({ Accept: "application/json" });
  const options = { method, headers, credentials: "same-origin" };
  if (method !== "GET") {
    const csrf = await request("GET", "/api/auth/csrf");
    headers.set(csrf.headerName, csrf.token);
  }
  if (body instanceof URLSearchParams) {
    options.body = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options);
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    const error = new Error(detail.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? undefined : response.json();
}

export const movieApi = {
  register: fields => request("POST", "/api/auth/register", fields),
  login: (username, password) => request("POST", "/api/auth/login", new URLSearchParams({ username, password })),
  logout: () => request("POST", "/api/auth/logout"),
  me: () => request("GET", "/api/auth/me"),
  genres: () => request("GET", "/api/genres"),
  movies: ({ q = "", genreId } = {}) => {
    const params = new URLSearchParams({ q });
    if (genreId != null) params.set("genreId", genreId);
    return request("GET", `/api/movies?${params}`);
  },
  movie: id => request("GET", `/api/movies/${encodeURIComponent(id)}`),
  library: status => request("GET", "/api/library" + (status ? "?status=" + encodeURIComponent(status) : "")),
  add: movieId => request("POST", "/api/library", { movieId }),
  watch: id => request("PUT", `/api/library/${encodeURIComponent(id)}/watched`),
  rate: (id, score) => request("PUT", `/api/library/${encodeURIComponent(id)}/rating`, { score }),
  remove: id => request("DELETE", `/api/library/${encodeURIComponent(id)}`)
};
