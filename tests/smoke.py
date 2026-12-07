"""HTTP acceptance tests against a running backend. Python 3.9+, standard library only."""
import argparse
import concurrent.futures
import datetime
import http.cookiejar
import json
import secrets
import urllib.error
import urllib.parse
import urllib.request


class Client:
    def __init__(self, base):
        self.base = base.rstrip("/")
        self.jar = http.cookiejar.CookieJar()
        self.http = urllib.request.build_opener(
            urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(self.jar)
        )
        self.csrf = {}

    def request(self, method, path, body=None, *, expected=200, form=False, csrf=True):
        headers = {"Accept": "application/json"}
        if method != "GET" and csrf:
            headers.update(self.csrf)
        data = None
        if body is not None:
            if form:
                headers["Content-Type"] = "application/x-www-form-urlencoded"
                data = urllib.parse.urlencode(body).encode()
            else:
                headers["Content-Type"] = "application/json"
                data = json.dumps(body).encode()
        req = urllib.request.Request(self.base + path, data=data, headers=headers, method=method)
        try:
            res = self.http.open(req, timeout=15)
        except urllib.error.HTTPError as error:
            res = error
        with res:
            raw = res.read()
            if res.status != expected:
                raise AssertionError(f"{method} {path}: expected {expected}, received {res.status}: {raw[:300]!r}")
            return json.loads(raw) if raw else None

    def refresh(self):
        result = self.request("GET", "/api/auth/csrf")
        self.csrf = {result["headerName"]: result["token"]}

    def login(self, name, password, expected=204):
        self.request("POST", "/api/auth/login", {"username": name, "password": password},
                     form=True, expected=expected)
        if expected == 204:
            self.refresh()


def account(tag):
    name = "test_" + tag + secrets.token_hex(5)
    return dict(firstName="Casey", lastName="Test", username=name,
                email=name + "@example.test", password=secrets.token_urlsafe(16))


def run(base):
    a, b = Client(base), Client(base)
    u, v = account("a"), account("b")
    movies = a.request("GET", "/api/movies")
    genres = a.request("GET", "/api/genres")
    assert len(movies) >= 15 and len(genres) >= 15
    m = movies[0]
    mid = m["movieId"]
    path = "/api/library/" + str(mid)
    assert a.request("GET", "/api/movies/" + str(mid)) == m
    params = urllib.parse.urlencode({"q": m["title"].upper(), "genreId": m["genreId"]})
    assert m in a.request("GET", "/api/movies?" + params)
    assert m in a.request("GET", "/api/movies?" + urllib.parse.urlencode({"q": m["director"]}))
    assert a.request("GET", "/api/movies?q=%25") == []
    a.request("GET", "/api/movies/999999999", expected=404)
    a.request("GET", "/api/library", expected=401)
    print("PASS public catalog, literal search, filtering, detail, anonymous access")

    a.request("POST", "/api/auth/register", u, expected=403)
    for client, user in ((a, u), (b, v)):
        client.refresh()
        client.request("POST", "/api/auth/register", {**user, "password": "short"}, expected=400)
        profile = client.request("POST", "/api/auth/register", user, expected=201)
        assert set(profile) == {"userId", "firstName", "lastName", "username", "email"}
        client.request("POST", "/api/auth/register", {**user, "username": user["username"].upper(),
                       "email":"different_"+user["email"]}, expected=409)
        client.request("POST", "/api/auth/register", {**user, "username": "other_"+user["username"],
                       "email":user["email"].upper()}, expected=409)
        client.login(user["username"], "wrong-password", expected=401)
        before = next(c.value for c in client.jar if c.name == "JSESSIONID")
        client.login(user["username"].upper(), user["password"])
        after = next(c.value for c in client.jar if c.name == "JSESSIONID")
        assert before != after
        assert client.request("GET", "/api/auth/me") == profile
    print("PASS CSRF, registration, unique username/email, password validation, login, session rotation")

    a.request("POST", "/api/library", {"movieId": mid}, csrf=False, expected=403)
    a.request("POST", "/api/library", {"movieId": 999999999}, expected=404)
    a.request("POST", "/api/library", {"movieId": mid, "userId": 1}, expected=400)
    entry = a.request("POST", "/api/library", {"movieId": mid}, expected=201)
    assert entry["status"] == "WATCHLIST" and entry["dateWatched"] is None and entry["personalRating"] is None
    assert a.request("GET", "/api/library?status=WATCHLIST") == [entry]
    a.request("POST", "/api/library", {"movieId": mid}, expected=409)
    a.request("PUT", path + "/rating", {"score": 3}, expected=409)
    assert b.request("GET", "/api/library") == []
    b.request("PUT", path + "/watched", expected=404)
    b.request("PUT", path + "/rating", {"score": 1}, expected=404)
    b.request("DELETE", path, expected=404)
    print("PASS watchlist add/list, duplicate prevention, ownership across two accounts")

    watched = a.request("PUT", path + "/watched")
    assert watched["dateAdded"] == entry["dateAdded"]
    assert datetime.date.fromisoformat(watched["dateWatched"]) >= datetime.date.fromisoformat(entry["dateAdded"])
    assert watched["personalRating"] is None and watched["status"] == "WATCHED"
    assert a.request("PUT", path + "/watched") == watched
    assert a.request("GET", "/api/library?status=WATCHLIST") == []
    assert a.request("GET", "/api/library?status=WATCHED") == [watched]
    for bad in (0, 6, 3.5, None):
        a.request("PUT", path + "/rating", {"score": bad}, expected=400)
    for score in (4, 2):
        assert a.request("PUT", path + "/rating", {"score": score})["personalRating"] == score
    a.request("GET", "/api/library?status=UNKNOWN", expected=400)
    a.request("POST", "/api/auth/logout", expected=204)
    a.request("GET", "/api/auth/me", expected=401)
    a.refresh()
    a.login(u["username"], u["password"])
    assert a.request("GET", "/api/library")[0]["personalRating"] == 2
    a.request("DELETE", path, expected=204)
    assert a.request("GET", "/api/library") == []
    a.request("DELETE", path, expected=404)
    print("PASS watched history, rating create/update, validation, logout, persisted data, deletion")

    # Concurrent requests from the same account must create exactly one entry.
    def race(_):
        try:
            a.request("POST", "/api/library", {"movieId": mid}, expected=201)
            return 201
        except AssertionError as e:
            if "received 409:" in str(e):
                return 409
            raise
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(race, range(2))) == [201, 409]
    a.request("DELETE", path, expected=204)
    for client in (a, b):
        client.request("POST", "/api/auth/logout", expected=204)
    print("PASS simultaneous duplicate adds")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8080")
    run(parser.parse_args().base)
