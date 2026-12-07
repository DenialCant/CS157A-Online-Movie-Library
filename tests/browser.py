"""Optional: exercise the exported JavaScript client in Chromium against a running API."""
import argparse
import os
import secrets
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://127.0.0.1:8080")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
    page = browser.new_page()
    # Establish the backend origin for the shared client without depending on a UI page.
    page.goto(args.base.rstrip("/") + "/api/genres")
    result = page.evaluate("""async ({name, password}) => {
        const {movieApi: api} = await import('/js/movie-api.js');
        const profile = await api.register({firstName:'Browser', lastName:'Test',
            username:name, email:name+'@example.test', password});
        await api.login(name, password);
        if ((await api.me()).userId !== profile.userId) throw Error('Profile mismatch');
        const genres = await api.genres();
        const [movie] = await api.movies({genreId:genres[0].genreId});
        const id = movie.movieId;
        if ((await api.movie(id)).title !== movie.title) throw Error('Detail mismatch');
        await api.add(id);
        if ((await api.library('WATCHLIST')).length !== 1) throw Error('Watchlist mismatch');
        await api.watch(id);
        await api.rate(id, 5);
        const [entry] = await api.library('WATCHED');
        if (entry.personalRating !== 5 || !entry.dateWatched) throw Error('Rating mismatch');
        await api.remove(id);
        if ((await api.library()).length) throw Error('Removal failed');
        await api.logout();
        try { await api.me(); } catch (e) { if (e.status === 401) return 'PASS'; throw e; }
        throw Error('Logout failed');
    }""", {"name":"browser_"+secrets.token_hex(5), "password":secrets.token_urlsafe(16)})
    assert result == "PASS"
    print("PASS browser ES module, session cookies and all client methods")
    browser.close()
