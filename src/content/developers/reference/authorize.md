---
title: Ask a person to connect your app
summary: "`GET /oauth/authorize`"
group: Reference
order: 110
---

A page, not a call: open it in the person's browser. It asks them to sign in, choose a workspace and its brands, and approve.

When they approve they are sent to `redirect_uri` with `code` and your `state`. When they decline, with `error=access_denied`, `error_description` and your `state`. Check that `state` is the one you sent.

When the request itself is wrong nobody is sent back: the page says what is wrong.

## Request

```text
https://api.adfunnl.com/oauth/authorize
```

Open it in the person's browser.

### Parameters

| Name | Type | About |
|---|---|---|
| `client_id` (required) | string | Your app's id. |
| `redirect_uri` (required) | string | Where to send the person afterwards. Exactly as it is registered for your app. |
| `response_type` (required) | string | Always `code`. |
| `code_challenge` (required) | string | The SHA-256 of your `code_verifier`, in base64url without padding: 43 characters. |
| `code_challenge_method` (required) | string | Always `S256`. |
| `scope` | string | The scopes you need, separated by spaces, among those your app is registered for. `brands:read` is always added, so it is all you get when you leave this out. |
| `state` | string | Anything unguessable that ties the answer to this person's session with you. You get it back unchanged. Always send one. |
| `response_mode` | string | How `code` comes back: in the address after `?`, after `#`, or posted as a form. One of `query`, `fragment`, `form_post`. Usually `query`. |

## Answer: 200

The approval page.

## Answer: 302

To the sign-in page first, when the person isn't signed in.

## Errors

| Status | Code | Message |
|---|---|---|
| 400 |  | A page saying that the request is wrong: a parameter is missing, or `redirect_uri` or `scope` isn't one your app is registered for. |
| 401 |  | A page saying that the app can't be used: `client_id` is unknown or the app is suspended. |
