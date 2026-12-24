---
title: Exchange a code, or refresh
summary: "`POST /oauth/token`"
group: Reference
order: 111
---

Gives a new access token and refresh token, for a `code` or for a refresh token. See [Staying connected](/developers/connecting#staying-connected) for what happens to the old refresh token.

An app with a secret must send it, as `client_secret` or with `client_id` in HTTP Basic authentication.

Limits: 30 a minute for the app. For an app without a secret: 300 a minute for the app, and 5 a minute for each person. Calls that don't prove they are your app's, by its secret or by a live code or refresh token, count for the address they come from instead: 60 a minute from one address. Over a limit the answer is 429 `temporarily_unavailable`: wait the seconds in `Retry-After`, and keep your tokens.

A request that can't be read at all is a 400 without a body.

## Request

```bash
curl -X POST https://api.adfunnl.com/oauth/token \
  --data-urlencode "grant_type=authorization_code" \
  --data-urlencode "code=CODE" \
  --data-urlencode "redirect_uri=REDIRECT_URI" \
  --data-urlencode "code_verifier=CODE_VERIFIER" \
  --data-urlencode "client_id=CLIENT_ID" \
  --data-urlencode "client_secret=CLIENT_SECRET"
```

### Body, with `grant_type=authorization_code`

| Field | Type | About |
|---|---|---|
| `grant_type` | string | Always `authorization_code`. |
| `code` | string | The code from your redirect address. It works once, for 10 minutes. |
| `redirect_uri` | string | The same one you sent to `/oauth/authorize`. |
| `code_verifier` | string | The random text whose SHA-256 was `code_challenge`. |
| `client_id` | string | Your app's id. |
| `client_secret` | string | Your app's secret, if it has one. |

### Body, with `grant_type=refresh_token`

| Field | Type | About |
|---|---|---|
| `grant_type` | string | Always `refresh_token`. |
| `refresh_token` | string | The newest one you were given. |
| `client_id` | string | Your app's id. |
| `client_secret` | string | Your app's secret, if it has one. |
| `scope` | string | Fewer scopes than the connection has, separated by spaces. The new tokens keep only these and `brands:read`. Leave it out to keep all. |

## Answer: 200

The new tokens. Save both.

| Field | Type | About |
|---|---|---|
| `access_token` | string |  |
| `token_type` | string | Always `Bearer`. |
| `expires_in` | integer | Seconds the access token lasts: 3600. |
| `refresh_token` | string | Replaces the one you had. Save it. |
| `scope` | string | The scopes it has, separated by spaces. |
| `created_at` | integer | When it was made, in seconds since 1970. |

## Errors

| Status | Code | Message |
|---|---|---|
| 400 | `invalid_grant` | The provided authorization grant is invalid, expired, revoked, does not match the redirection URI used in the authorization request, or was issued to another client. |
| 400 | `invalid_request` | Missing required parameter: code_verifier. |
| 400 | `invalid_scope` | The requested scope is invalid, unknown, or malformed. |
| 400 | `unsupported_grant_type` | The authorization grant type is not supported by the authorization server. |
| 401 | `invalid_client` | Client authentication failed due to unknown client, no client authentication included, or unsupported authentication method. |
| 401 | `unauthorized_client` | The client is not authorized to perform this request using this method. |
| 429 | `temporarily_unavailable` | Too many token requests. Try again in 12 s. |
