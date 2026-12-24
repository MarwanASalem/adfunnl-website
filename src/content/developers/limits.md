---
title: Limits
summary: How much an app can ask, and what to do when it is too much.
group: Guides
order: 8
---

Each call counts as 1 request. Audience splits, ad sets, ads and attribution count as 5 requests. These are the usual limits:

| `limit` | Usual | In development |
|---|---|---|
| `connection_minute` | 60 | 30 |
| `connection_day` | 10,000 | 1,000 |
| `workspace_minute` | 120 | 120 |
| `app_minute` | 600 | 600 |
| `connection_in_progress` | 1 | 1 |
| `api_in_progress` | 1 | 1 |

- `connection_minute` and `connection_day` are for one connection. A day ends at midnight UTC.
- `workspace_minute` is for all apps connected to one workspace, `app_minute` for all connections of your app.
- `connection_in_progress` and `api_in_progress` are how many calls can run at the same time: for one connection, and for all connections of every app together. For now only one call runs at a time in all, so a 429 with `api_in_progress` is normal: wait the seconds in `Retry-After` and try again, more than once if need be. These two numbers will rise. For each connection, wait for the answer before you make the next call. A call you stop waiting for still runs, and holds its place for up to 30 seconds.
- After 20 calls a minute with a bad token from one address, further ones answer 429 with `bad_token_minute`. Good tokens from there still work.

Over a limit the answer is 429 `rate_limited`, with the name in `limit`. **Wait the seconds in `Retry-After`, then try again.** Calls that are refused this way don't count, nor do ones without a good token or to an address that doesn't exist. Every other call does, also when the answer is an error. The `RateLimit-*` headers are for `connection_minute`, or on a 429 for the limit you were over. Your app may have other numbers than these, so go by the headers.
