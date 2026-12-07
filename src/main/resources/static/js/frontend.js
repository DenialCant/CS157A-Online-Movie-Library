import { movieApi } from "/js/movie-api.js";
import { previewApi } from "/js/preview-api.js";

const app = document.querySelector("#app");
const notice = document.querySelector("#notice");
const accountMenu = document.querySelector("#account-menu");
const previewMode = new URLSearchParams(location.search).get("preview") === "1";
const api = previewMode ? previewApi : movieApi;
let profile = null;
let genreList = [];
let noticeTimer;

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const dateLabel = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString() : "—";
const hueFor = id => (Number(id || 1) * 47 + 18) % 360;
const setNotice = (message, kind = "success") => {
  clearTimeout(noticeTimer);
  notice.innerHTML = message ? `<div class="notice notice-${kind}" role="${kind === "error" ? "alert" : "status"}">${escapeHtml(message)}</div>` : "";
  if (message) noticeTimer = setTimeout(() => { notice.innerHTML = ""; }, 5000);
};
const displayError = error => setNotice(error?.message || "Something went wrong. Please try again.", "error");
const route = () => {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query = ""] = raw.split("?");
  return { path: path || "home", params: new URLSearchParams(query) };
};
const go = (path, params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== "" && value != null)).toString();
  location.hash = `/${path}${query ? `?${query}` : ""}`;
};
const poster = (movie, size = "") => `<div class="poster ${size}" style="--hue:${hueFor(movie.genreId)}"><span class="poster-title">${escapeHtml(movie.title)}</span><span class="poster-year">${escapeHtml(movie.releaseDate?.slice(0, 4))}</span></div>`;
const movieCard = (movie, entry = null) => `<article class="movie-card">
  <a class="poster-link" href="#/movie/${encodeURIComponent(movie.movieId)}" aria-label="View ${escapeHtml(movie.title)}">${poster(movie)}</a>
  <div class="card-body"><p class="card-meta"><span>${escapeHtml(movie.genre)}</span><span aria-hidden="true">·</span><span>${escapeHtml(movie.durationMinutes)} min</span></p>
  <h3><a href="#/movie/${encodeURIComponent(movie.movieId)}">${escapeHtml(movie.title)}</a></h3><p class="muted small">${escapeHtml(movie.director)}</p>
  <div class="card-actions"><a class="btn btn-ghost" href="#/movie/${encodeURIComponent(movie.movieId)}">View Details</a>
  ${entry ? `<span class="status-pill">${entry.status === "WATCHED" ? "Watched" : "Watchlist"}</span>` : profile ? `<button class="btn btn-primary" type="button" data-action="add" data-id="${escapeHtml(movie.movieId)}">Add to Watchlist</button>` : `<a class="btn btn-primary" href="#/login">Sign in to save</a>`}
  </div></div></article>`;
const accountMarkup = () => profile ? `<button class="profile-trigger" type="button" data-account-toggle aria-expanded="false"><span class="avatar">${escapeHtml((profile.firstName?.[0] || "M") + (profile.lastName?.[0] || "B"))}</span><span class="profile-name">${escapeHtml(profile.firstName)}</span></button><div class="profile-panel" hidden data-account-panel><p><strong>${escapeHtml(profile.username)}</strong></p><a href="#/library">My Library</a><button class="btn btn-ghost btn-sm" type="button" data-action="logout">Sign out</button></div>` : `<div class="account-actions"><a class="btn btn-ghost btn-sm" href="#/login">Sign in</a><a class="btn btn-primary btn-sm" href="#/register">Register</a></div>`;

async function refreshProfile() {
  try { profile = await api.me(); }
  catch (error) { profile = null; if (error.status !== 401) console.warn("Profile unavailable", error); }
  accountMenu.innerHTML = accountMarkup();
}

function pageShell(title, content, subtitle = "") {
  document.title = `${title} · MovieBox`;
  return `<div class="content-page"><div class="page-head"><div><p class="kicker">MovieBox</p><h1>${escapeHtml(title)}</h1>${subtitle ? `<p class="muted">${escapeHtml(subtitle)}</p>` : ""}</div></div>${content}</div>`;
}

async function renderHome() {
  const movies = await api.movies({});
  const entries = profile ? await api.library() : [];
  const byId = new Map(entries.map(entry => [String(entry.movie.movieId), entry]));
  const featured = movies[0];
  const planned = entries.filter(entry => entry.status === "WATCHLIST");
  const watched = entries.filter(entry => entry.status === "WATCHED");
  const rated = watched.filter(entry => entry.personalRating != null);
  const avg = rated.length ? (rated.reduce((sum, entry) => sum + entry.personalRating, 0) / rated.length).toFixed(1) : "—";
  const hero = featured ? `<section class="hero" style="--hue:${hueFor(featured.genreId)}"><div class="hero-scrim"></div><div class="hero-grid"><div class="hero-poster">${poster(featured, "poster-lg")}</div><div class="hero-copy"><p class="kicker">Featured</p><h1>${escapeHtml(featured.title)}</h1><p class="hero-meta"><span>${escapeHtml(featured.releaseDate?.slice(0, 4))}</span><span>${escapeHtml(featured.genre)}</span><span>${escapeHtml(featured.durationMinutes)} min</span><span>${escapeHtml(featured.director)}</span></p><p class="lede">${escapeHtml(featured.description)}</p><div class="hero-actions"><a class="btn btn-ghost" href="#/movie/${encodeURIComponent(featured.movieId)}">View Details</a>${byId.has(String(featured.movieId)) ? `<span class="status-pill">${byId.get(String(featured.movieId)).status === "WATCHED" ? "Watched" : "Watchlist"}</span>` : profile ? `<button class="btn btn-primary" data-action="add" data-id="${escapeHtml(featured.movieId)}">Add to Watchlist</button>` : `<a class="btn btn-primary" href="#/login">Sign in to save</a>`}</div></div></div></section>` : "";
  const stats = profile ? `<section class="stats-row" aria-label="Library statistics"><article class="stat-card"><p class="stat-label">Watchlist</p><p class="stat-value">${planned.length}</p></article><article class="stat-card"><p class="stat-label">Watched</p><p class="stat-value">${watched.length}</p></article><article class="stat-card"><p class="stat-label">Average rating</p><p class="stat-value">${avg}</p></article></section>` : "";
  const recent = entries.slice(0, 8);
  const rail = (label, list, showAll = false) => `<section class="rail"><div class="rail-head"><h2>${label}</h2>${showAll ? `<a href="#/library">Open library</a>` : ""}</div>${list.length ? `<div class="rail-track">${list.map(item => { const entry = item?.movie ? item : null; return movieCard(entry ? entry.movie : item, entry); }).join("")}</div>` : `<div class="empty-state"><p>${profile ? "Your library is empty. Browse movies to add one." : "Sign in to build your personal movie library."}</p><a class="btn btn-primary" href="${profile ? "#/movies" : "#/login"}">${profile ? "Browse Movies" : "Sign in"}</a></div>`}</section>`;
  app.innerHTML = hero + stats + rail(profile ? "Recently added to your library" : "Popular in the catalog", profile ? recent : movies.slice(0, 8), true) + (profile ? rail("Planned watchlist", planned) + rail("Watched movies", watched) : "");
}

async function renderMovies(params) {
  const [movies, genres] = await Promise.all([api.movies({ q: params.get("q") || "", genreId: params.get("genreId") || undefined }), api.genres()]);
  genreList = genres;
  const selectedGenre = params.get("genreId") || "";
  const content = `<form class="filter-bar browse-controls" id="movie-filter"><div class="field"><label for="movie-query">Search title or director</label><input id="movie-query" name="q" type="search" value="${escapeHtml(params.get("q") || "")}" placeholder="Search movies"></div><div class="field"><label for="genre-filter">Genre</label><select id="genre-filter" name="genreId"><option value="">All genres</option>${genres.map(genre => `<option value="${escapeHtml(genre.genreId)}" ${String(genre.genreId) === selectedGenre ? "selected" : ""}>${escapeHtml(genre.name)}</option>`).join("")}</select></div><button class="btn btn-primary" type="submit">Search</button></form><p class="result-count">${movies.length} ${movies.length === 1 ? "title" : "titles"}</p>${movies.length ? `<div class="movie-grid">${movies.map(movie => movieCard(movie)).join("")}</div>` : `<div class="empty-state"><h2>No movies found</h2><p>Try a different search or genre.</p><a class="btn btn-ghost" href="#/movies">Clear filters</a></div>`}`;
  app.innerHTML = pageShell("Browse Movies", content, "Search the catalog and add titles to your personal watchlist.");
}

async function renderDetail(id) {
  const movie = await api.movie(id);
  let entry = null;
  if (profile) entry = (await api.library()).find(item => String(item.movie.movieId) === String(id)) || null;
  const actions = entry ? `<span class="status-pill">${entry.status === "WATCHED" ? "Watched" : "Watchlist"}</span>${entry.status === "WATCHLIST" ? `<button class="btn btn-primary" data-action="watch" data-id="${escapeHtml(id)}">Move to Watched</button>` : `<form class="inline-rating" data-form="rating" data-id="${escapeHtml(id)}"><label for="rating">Your rating</label><select id="rating" name="score" required><option value="">Choose</option>${[1,2,3,4,5].map(score => `<option value="${score}" ${entry.personalRating === score ? "selected" : ""}>${score} / 5</option>`).join("")}</select><button class="btn btn-ghost" type="submit">Save rating</button></form>`}<button class="btn btn-danger" data-action="remove" data-id="${escapeHtml(id)}">Remove from Library</button>` : profile ? `<button class="btn btn-primary" data-action="add" data-id="${escapeHtml(id)}">Add to Watchlist</button>` : `<a class="btn btn-primary" href="#/login">Sign in to save</a>`;
  app.innerHTML = `<section class="detail-hero" style="--hue:${hueFor(movie.genreId)}"><div class="detail-grid"><div class="movie-detail-poster">${poster(movie, "poster-xl")}</div><div><p class="kicker">${escapeHtml(movie.genre)}</p><h1>${escapeHtml(movie.title)}</h1><p class="hero-meta"><span>${escapeHtml(movie.releaseDate?.slice(0, 4))}</span><span>${escapeHtml(movie.durationMinutes)} min</span><span>${escapeHtml(movie.director)}</span></p><p class="lede">${escapeHtml(movie.description)}</p><div class="hero-actions">${actions}</div></div></div></section><section class="rail"><a href="#/movies">← Back to catalog</a></section>`;
  document.title = `${movie.title} · MovieBox`;
}

async function renderLibrary(params) {
  if (!profile) { go("login", { next: "library" }); return; }
  const status = params.get("status") === "WATCHED" ? "WATCHED" : "WATCHLIST";
  const entries = await api.library(status);
  const tabs = `<nav class="tabs" aria-label="Library sections"><a class="${status === "WATCHLIST" ? "is-active" : ""}" href="#/library?status=WATCHLIST">Watchlist</a><a class="${status === "WATCHED" ? "is-active" : ""}" href="#/library?status=WATCHED">Watched</a></nav>`;
  const rows = entries.map(entry => `<article class="library-row"><a href="#/movie/${encodeURIComponent(entry.movie.movieId)}">${poster(entry.movie, "poster-sm")}</a><div class="library-row-copy"><h3><a href="#/movie/${encodeURIComponent(entry.movie.movieId)}">${escapeHtml(entry.movie.title)}</a></h3><p class="muted small">${escapeHtml(entry.movie.genre)} · ${escapeHtml(entry.movie.releaseDate?.slice(0, 4))} · ${escapeHtml(entry.movie.durationMinutes)} min · Added ${escapeHtml(dateLabel(entry.dateAdded))}</p>${status === "WATCHED" ? `<p class="muted small">Watched ${escapeHtml(dateLabel(entry.dateWatched))} · Rating ${entry.personalRating == null ? "not rated" : `${escapeHtml(entry.personalRating)} / 5`}</p><form class="inline-rating" data-form="rating" data-id="${escapeHtml(entry.movie.movieId)}"><label for="rating-${escapeHtml(entry.movie.movieId)}">Personal rating</label><select id="rating-${escapeHtml(entry.movie.movieId)}" name="score" required><option value="">Choose</option>${[1,2,3,4,5].map(score => `<option value="${score}" ${entry.personalRating === score ? "selected" : ""}>${score} / 5</option>`).join("")}</select><button class="btn btn-ghost btn-sm" type="submit">Save rating</button></form>` : ""}</div><div class="library-actions">${status === "WATCHLIST" ? `<button class="btn btn-primary btn-sm" data-action="watch" data-id="${escapeHtml(entry.movie.movieId)}">Move to Watched</button>` : ""}<button class="btn btn-danger btn-sm" data-action="remove" data-id="${escapeHtml(entry.movie.movieId)}">Remove</button></div></article>`).join("");
  app.innerHTML = pageShell("My Library", `${tabs}${rows ? `<div class="library-list">${rows}</div>` : `<div class="empty-state"><h2>${status === "WATCHLIST" ? "Your watchlist is empty" : "No watched movies yet"}</h2><p>Browse the catalog to add movies to your library.</p><a class="btn btn-primary" href="#/movies">Browse Movies</a></div>`}`);
}

function renderAuth(register = false, params = new URLSearchParams()) {
  if (profile) { go("library"); return; }
  document.title = `${register ? "Create account" : "Sign in"} · MovieBox`;
  const fields = register ? `<div class="field-row"><div class="field"><label for="firstName">First name</label><input id="firstName" name="firstName" maxlength="60" required autocomplete="given-name"></div><div class="field"><label for="lastName">Last name</label><input id="lastName" name="lastName" maxlength="60" required autocomplete="family-name"></div></div><div class="field"><label for="email">Email</label><input id="email" name="email" type="email" maxlength="254" required autocomplete="email"></div>` : "";
  app.innerHTML = `<section class="panel auth-panel"><p class="kicker">MovieBox account</p><h1>${register ? "Create account" : "Welcome back"}</h1><p class="muted">${register ? "Create an account to keep a private movie library." : "Sign in to view and update your library."}</p><form class="auth-form" data-form="${register ? "register" : "login"}" data-next="${escapeHtml(params.get("next") || "")}">${fields}<div class="field"><label for="username">Username</label><input id="username" name="username" required minlength="3" maxlength="32" autocomplete="username"></div><div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required minlength="8" maxlength="72" autocomplete="${register ? "new-password" : "current-password"}"></div><button class="btn btn-primary" type="submit">${register ? "Create account" : "Sign in"}</button></form><p class="auth-links">${register ? `Already registered? <a href="#/login">Sign in</a>` : `New here? <a href="#/register">Create an account</a>`}</p></section>`;
}

async function render() {
  const { path, params } = route();
  document.querySelectorAll("[data-nav-link]").forEach(link => link.classList.toggle("is-active", path === link.dataset.navLink || (path.startsWith("movie/") && link.dataset.navLink === "movies")));
  document.querySelector("[data-nav]").classList.remove("is-open");
  app.innerHTML = `<div class="page loading-state"><p class="muted">Loading…</p></div>`;
  try {
    if (path === "home") await renderHome();
    else if (path === "movies") await renderMovies(params);
    else if (path.startsWith("movie/")) await renderDetail(decodeURIComponent(path.slice(6)));
    else if (path === "library") await renderLibrary(params);
    else if (path === "login") renderAuth(false, params);
    else if (path === "register") renderAuth(true, params);
    else app.innerHTML = pageShell("Page not found", `<div class="empty-state"><p>This page is unavailable.</p><a class="btn btn-primary" href="#/home">Go home</a></div>`);
  } catch (error) {
    if (error.status === 401 && path === "library") { profile = null; accountMenu.innerHTML = accountMarkup(); go("login", { next: "library" }); return; }
    displayError(error);
    app.innerHTML = pageShell("Could not load this page", `<div class="empty-state"><p>${escapeHtml(error.message)}</p><button class="btn btn-primary" type="button" data-action="retry">Try again</button></div>`);
  }
}

document.addEventListener("click", async event => {
  const toggle = event.target.closest("[data-account-toggle]");
  if (toggle) {
    const panel = accountMenu.querySelector("[data-account-panel]");
    const open = panel.hasAttribute("hidden");
    panel.toggleAttribute("hidden", !open);
    toggle.setAttribute("aria-expanded", String(open));
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  button.disabled = true;
  try {
    if (action === "add") { if (!profile) { go("login"); return; } await api.add(Number(id)); setNotice("Added to your watchlist."); }
    if (action === "watch") { await api.watch(Number(id)); setNotice("Moved to watched."); }
    if (action === "remove") { await api.remove(Number(id)); setNotice("Removed from your library."); }
    if (action === "logout") { await api.logout(); profile = null; accountMenu.innerHTML = accountMarkup(); setNotice("You are signed out."); go("home"); return; }
    if (action === "retry") { await render(); return; }
    await render();
  } catch (error) { displayError(error); button.disabled = false; }
});

document.addEventListener("submit", async event => {
  const form = event.target;
  if (form.id === "nav-search-form") { event.preventDefault(); go("movies", { q: form.elements.q.value.trim() }); return; }
  if (form.id === "movie-filter") { event.preventDefault(); go("movies", { q: form.elements.q.value.trim(), genreId: form.elements.genreId.value }); return; }
  if (!form.matches("[data-form]")) return;
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form).entries());
  const submit = form.querySelector("[type=submit]");
  submit.disabled = true;
  try {
    if (form.dataset.form === "login") {
      await api.login(values.username, values.password);
      await refreshProfile();
      setNotice("Signed in successfully.");
      go(form.dataset.next === "library" ? "library" : "home");
    } else if (form.dataset.form === "register") {
      await api.register(values);
      setNotice("Account created. Sign in to continue.");
      go("login");
    } else if (form.dataset.form === "rating") {
      await api.rate(Number(form.dataset.id), Number(values.score));
      setNotice("Rating saved.");
      await render();
    }
  } catch (error) { displayError(error); submit.disabled = false; }
});

document.querySelector("[data-nav-toggle]").addEventListener("click", event => {
  const nav = document.querySelector("[data-nav]");
  const open = nav.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});
window.addEventListener("hashchange", render);
document.addEventListener("click", event => {
  if (!event.target.closest("#account-menu")) {
    const panel = accountMenu.querySelector("[data-account-panel]");
    const button = accountMenu.querySelector("[data-account-toggle]");
    if (panel && button) { panel.setAttribute("hidden", ""); button.setAttribute("aria-expanded", "false"); }
  }
});

if (previewMode) document.body.insertAdjacentHTML("afterbegin", '<div class="preview-banner">Preview mode · sample data only · changes reset when you reload</div>');
await refreshProfile();
await render();
