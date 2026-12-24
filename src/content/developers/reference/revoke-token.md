---
title: Disconnect
summary: "`POST /oauth/revoke`"
group: Reference
order: 112
---

Ends the whole connection the token belongs to: every access and refresh token of it stops at once, and the person has to approve your app again. Use it when someone disconnects your app on your side, and for nothing else.

A token that is unknown, expired or already retired ends nothing, and is answered the same way.

## Request

```bash
curl -X POST https://api.adfunnl.com/oauth/revoke \
  --data-urlencode "token=TOKEN" \
  --data-urlencode "client_id=CLIENT_ID" \
  --data-urlencode "client_secret=CLIENT_SECRET"
```

### Body

| Field | Type | About |
|---|---|---|
| `token` | string | An access token or refresh token of the connection. |
| `token_type_hint` | string | Which of the two it is. Optional. One of `access_token`, `refresh_token`. |
| `client_id` | string | Your app's id. |
| `client_secret` | string | Your app's secret, if it has one. |

## Answer: 200

Done, or there was nothing to end. The body is an empty object.

## Errors

| Status | Code | Message |
|---|---|---|
| 403 | `unauthorized_client` | You are not authorized to revoke this token |
