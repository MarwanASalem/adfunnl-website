"""A small app on the AdFunnl API, in Python 3.10 or later. No packages needed.

    ADFUNNL_CLIENT_SECRET=... python3 app.py

Open the address it prints, connect it, and it shows each brand's last 7 days.
For one person on your own computer. Before real customers: keep a connection
for each of them, in a database, with its tokens encrypted.
"""
import base64, hashlib, html, json, os, secrets, threading, time
from datetime import date, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

CLIENT_ID = os.environ.get("ADFUNNL_CLIENT_ID") or "YOUR_CLIENT_ID"
REDIRECT_URI = os.environ.get("ADFUNNL_REDIRECT_URI") or "http://localhost:3000/callback"
SCOPE = os.environ.get("ADFUNNL_SCOPE") or "brands:read reports:read"
SECRET = os.environ.get("ADFUNNL_CLIENT_SECRET") or exit("Set ADFUNNL_CLIENT_SECRET to your app's secret.")
API = os.environ.get("ADFUNNL_API") or "https://api.adfunnl.com"
FILE = os.environ.get("ADFUNNL_TOKENS") or "tokens.json"

HOME = urljoin(REDIRECT_URI, "/")
waiting = {}  # state -> code_verifier, for approvals under way
refreshing = threading.Lock()


class Failed(Exception):
    def __init__(self, message, code=None):
        super().__init__(message)
        self.code = code


# ── Tokens ──────────────────────────────────────────────────────────────
def load():
    if not os.path.exists(FILE):
        raise Failed("Not connected.", "not_connected")
    with open(FILE) as file:
        return json.load(file)


def save(tokens):
    # Written beside and moved over, so a crash can't leave half a file.
    with open(os.open(FILE + ".new", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as file:
        json.dump({**tokens, "expires_at": time.time() + tokens["expires_in"] - 60}, file)
    os.replace(FILE + ".new", FILE)


def token_call(**fields):
    body = urlencode({"client_id": CLIENT_ID, "client_secret": SECRET, **fields}).encode()
    status, answer, _ = call(Request(API + "/oauth/token", data=body))
    if status != 200:
        raise Failed(answer.get("error_description") or f"The token call answered {status}.", answer.get("error"))
    save(answer)
    return answer["access_token"]


def access_token(refused=None):
    # One refresh at a time: who waited here finds the new token in the file.
    with refreshing:
        tokens = load()
        if tokens["access_token"] != refused and time.time() < tokens["expires_at"]:
            return tokens["access_token"]
        return token_call(grant_type="refresh_token", refresh_token=tokens["refresh_token"])


# ── Calls ───────────────────────────────────────────────────────────────
def call(request):
    try:
        with urlopen(request, timeout=60) as answer:
            return answer.status, json.load(answer), answer.headers
    except HTTPError as error:
        with error:
            try:
                return error.code, json.load(error), error.headers
            except ValueError:
                return error.code, {}, error.headers


def get(path, **query):
    refused = None
    for tries in range(1, 6):
        token = access_token(refused)
        status, body, headers = call(Request(f"{API}{path}?{urlencode(query)}", headers={"Authorization": f"Bearer {token}"}))
        if status == 200:
            return body
        if status == 401 and not refused:
            refused = token
        elif status in (429, 503) and tries < 5:
            time.sleep(int(headers.get("Retry-After") or 5))
        else:
            break
    error = body.get("error", {})
    raise Failed(f"{error.get('code')}: {error.get('message')} ({error.get('request_id')})")


def every(path, **query):
    while True:
        page = get(path, **query)
        yield from page["data"]
        if not page["next_cursor"]:
            return
        query["cursor"] = page["next_cursor"]


# ── Pages ───────────────────────────────────────────────────────────────
def connect(_query):
    state, verifier = secrets.token_hex(16), secrets.token_urlsafe(32)
    waiting[state] = verifier
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    return 302, API + "/oauth/authorize?" + urlencode({
        "response_type": "code", "client_id": CLIENT_ID, "redirect_uri": REDIRECT_URI, "scope": SCOPE, "state": state,
        "code_challenge": challenge, "code_challenge_method": "S256"})


def come_back(query):
    verifier = waiting.pop(query.get("state"), None)
    if not verifier:
        raise Failed("This approval wasn't started here. Connect again.")
    if "error" in query:
        raise Failed(query.get("error_description") or query["error"])
    token_call(grant_type="authorization_code", code=query.get("code", ""), redirect_uri=REDIRECT_URI, code_verifier=verifier)
    return 302, HOME


def brands_page(_query):
    since, until = date.today() - timedelta(days=7), date.today() - timedelta(days=1)
    lines = []
    try:
        # One after the other: a connection has one call at a time.
        for brand in every("/v1/brands"):
            figures = ""
            if "reports:read" in SCOPE.split():
                report = get("/v1/reports", brand_id=brand["id"], since=since, until=until)
                figures = ": no ad accounts"
                for total in report["data"]:
                    # None means unknown, which isn't 0.
                    spend, roas = ("unknown" if total[name] is None else total[name] for name in ("spend", "roas"))
                    figures = f": spend {spend} {report['currency']}, ROAS {roas}"
            lines.append(f"<li>{html.escape(brand['name'] + figures)}</li>")
    except Failed as error:
        if error.code in ("not_connected", "invalid_grant"):
            return 200, '<p><a href="/connect">Connect AdFunnl</a></p>'
        raise
    return 200, f"<h1>Your brands, last 7 days</h1><ul>{''.join(lines)}</ul>"


PAGES = {"/": brands_page, "/connect": connect, urlsplit(REDIRECT_URI).path: come_back}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        address = urlsplit(self.path)
        page = PAGES.get(address.path)
        try:
            query = {name: values[0] for name, values in parse_qs(address.query).items()}
            status, answer = page(query) if page else (404, "Not found")
        except Exception as error:
            status, answer = 500, f'<p>{html.escape(str(error))}</p><p><a href="/connect">Connect again</a></p>'
        self.send_response(status)
        self.send_header("Location" if status == 302 else "Content-Type", answer if status == 302 else "text/html; charset=utf-8")
        self.end_headers()
        if status != 302:
            self.wfile.write(answer.encode())

    def log_message(self, *_):
        pass  # The address of an approval has its code in it.


if __name__ == "__main__":
    port = int(os.environ.get("PORT") or urlsplit(HOME).port or 3000)
    server = ThreadingHTTPServer(("localhost", port), Handler)
    print(f"Open {HOME}", flush=True)
    server.serve_forever()
