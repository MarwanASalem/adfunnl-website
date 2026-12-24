// A small app on the AdFunnl API, in Node 20 or later. No packages needed.
//
//   ADFUNNL_CLIENT_SECRET=... node app.mjs
//
// Open the address it prints, connect it, and it shows each brand's last 7 days.
// For one person on your own computer. Before real customers: keep a connection
// for each of them, in a database, with its tokens encrypted.
import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const CLIENT_ID = process.env.ADFUNNL_CLIENT_ID || "YOUR_CLIENT_ID";
const REDIRECT_URI = process.env.ADFUNNL_REDIRECT_URI || "http://localhost:3000/callback";
const SCOPE = process.env.ADFUNNL_SCOPE || "brands:read reports:read";
const SECRET = process.env.ADFUNNL_CLIENT_SECRET;
const API = process.env.ADFUNNL_API || "https://api.adfunnl.com";
const FILE = process.env.ADFUNNL_TOKENS || "tokens.json";
if (!SECRET) throw new Error("Set ADFUNNL_CLIENT_SECRET to your app's secret.");

const home = new URL("/", REDIRECT_URI);
const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
const waiting = new Map(); // state -> code_verifier, for approvals under way

// ── Tokens ──────────────────────────────────────────────────────────────
const load = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null);
function save(tokens) {
  // Written beside and moved over, so a crash can't leave half a file.
  writeFileSync(`${FILE}.new`, JSON.stringify({ ...tokens, expires_at: Date.now() + (tokens.expires_in - 60) * 1000 }), { mode: 0o600 });
  renameSync(`${FILE}.new`, FILE);
}

async function tokenCall(fields) {
  const answer = await fetch(`${API}/oauth/token`, {
    method: "POST",
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: SECRET, ...fields }),
  });
  const body = await answer.json().catch(() => ({}));
  if (!answer.ok) throw Object.assign(new Error(body.error_description || `The token call answered ${answer.status}.`), { code: body.error });
  save(body);
  return body.access_token;
}

// One refresh at a time: everyone who needs a token waits for the same one.
let refreshing = null;
function accessToken(refused) {
  const tokens = load();
  if (!tokens) throw Object.assign(new Error("Not connected."), { code: "not_connected" });
  if (tokens.access_token !== refused && Date.now() < tokens.expires_at) return tokens.access_token;
  refreshing ??= tokenCall({ grant_type: "refresh_token", refresh_token: tokens.refresh_token }).finally(() => { refreshing = null; });
  return refreshing;
}

// ── Calls ───────────────────────────────────────────────────────────────
async function get(path, query = {}) {
  const address = `${API}${path}?${new URLSearchParams(query)}`;
  let refused;
  for (let tries = 1; ; tries++) {
    const token = await accessToken(refused);
    const answer = await fetch(address, { headers: { Authorization: `Bearer ${token}` } });
    const body = await answer.json();
    if (answer.ok) return body;
    if (tries === 5) throw new Error(`${body.error.code}: ${body.error.message} (${body.error.request_id})`);
    if (answer.status === 401 && !refused) refused = token;
    else if (answer.status === 429 || answer.status === 503) await wait(Number(answer.headers.get("Retry-After") || 5));
    else throw new Error(`${body.error.code}: ${body.error.message} (${body.error.request_id})`);
  }
}

async function all(path, query = {}) {
  const rows = [];
  let cursor = null;
  do {
    const page = await get(path, { ...query, ...(cursor && { cursor }) });
    rows.push(...page.data);
    cursor = page.next_cursor;
  } while (cursor);
  return rows;
}

// ── Pages ───────────────────────────────────────────────────────────────
const safe = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const day = (ago) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);

function connect() {
  const state = randomBytes(16).toString("hex");
  const verifier = randomBytes(32).toString("base64url");
  waiting.set(state, verifier);
  return `${API}/oauth/authorize?${new URLSearchParams({
    response_type: "code", client_id: CLIENT_ID, redirect_uri: REDIRECT_URI, scope: SCOPE, state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
  })}`;
}

async function comeBack(query) {
  const verifier = waiting.get(query.get("state"));
  waiting.delete(query.get("state"));
  if (!verifier) throw new Error("This approval wasn't started here. Connect again.");
  if (query.get("error")) throw new Error(query.get("error_description") || query.get("error"));
  await tokenCall({ grant_type: "authorization_code", code: query.get("code"), redirect_uri: REDIRECT_URI, code_verifier: verifier });
}

async function brandsPage() {
  const brands = await all("/v1/brands");
  const lines = [];
  // One after the other: a connection has one call at a time.
  for (const brand of brands) {
    let figures = "";
    if (SCOPE.split(" ").includes("reports:read")) {
      const report = await get("/v1/reports", { brand_id: brand.id, since: day(7), until: day(1) });
      const total = report.data[0];
      // null means unknown, which isn't 0.
      figures = total ? `: spend ${total.spend ?? "unknown"} ${report.currency}, ROAS ${total.roas ?? "unknown"}` : ": no ad accounts";
    }
    lines.push(`<li>${safe(brand.name + figures)}</li>`);
  }
  return `<h1>Your brands, last 7 days</h1><ul>${lines.join("")}</ul>`;
}

const pages = {
  "/": async () => {
    try {
      return { page: await brandsPage() };
    } catch (error) {
      if (!["not_connected", "invalid_grant"].includes(error.code)) throw error;
      return { page: `<p><a href="/connect">Connect AdFunnl</a></p>` };
    }
  },
  "/connect": async () => ({ to: connect() }),
  [new URL(REDIRECT_URI).pathname]: async (query) => { await comeBack(query); return { to: home.href }; },
};

createServer(async (request, response) => {
  const { pathname, searchParams } = new URL(request.url, home);
  try {
    const answer = pages[pathname] ? await pages[pathname](searchParams) : null;
    if (answer?.to) return response.writeHead(302, { Location: answer.to }).end();
    response.writeHead(answer ? 200 : 404, { "Content-Type": "text/html; charset=utf-8" }).end(answer?.page ?? "Not found");
  } catch (error) {
    response.writeHead(500, { "Content-Type": "text/html; charset=utf-8" }).end(`<p>${safe(error.message)}</p><p><a href="/connect">Connect again</a></p>`);
  }
}).listen(process.env.PORT || home.port || 3000, "localhost", () => console.log(`Open ${home.href}`));
