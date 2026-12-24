---
title: Connecting
summary: Sign people in with OAuth, and keep the connection alive.
group: Guides
order: 4
---

Your app signs people in with OAuth 2.0: authorization code with PKCE. PKCE with `S256` is required, also when your app has a secret.

1. Make a random `code_verifier` and send the person to `/oauth/authorize` with its `code_challenge`.
2. They sign in, choose one workspace, choose all of its brands or only some, and approve everything you asked for or nothing.
3. They come back to your redirect address with a `code`, which works once and for 10 minutes.
4. Exchange it at `/oauth/token`, together with the `code_verifier`.

The result is a **connection**: your app, this person, this workspace. A token never says which workspace it is for and no call can name one: it is always the one that was approved. The same person approving your app again for the same workspace replaces the earlier connection, and its tokens stop.

A connection works only while the person who approved it is an active member of the workspace who may connect outside services, and while the workspace is on a paid plan. Trials don't count.

## Staying connected

An access token lasts one hour. Send it as `Authorization: Bearer <token>`; anywhere else it is ignored. Call the API from your server: browsers on other sites can't.

Before it expires, or when a call answers `invalid_token`, ask `/oauth/token` for a new pair with the refresh token. **Every refresh gives a new refresh token: save it, and use it next time.**

- The old refresh token keeps working until the new pair is first used: a call with the new access token, or a refresh with the new refresh token. So if an answer is lost on the way, refresh again with the old one. Each time you do, the new pair replaces the one from the time before, which stops at once: always store the newest.
- After that, the old one is refused with `invalid_grant`, and so is the refresh token of a replaced pair. For 60 seconds that is all, for apps whose workers refresh at nearly the same time. Later than that it means someone else may have a copy, so **the whole connection ends** and the person has to approve your app again. Keep one copy of the refresh token, where all your workers read it.
- Sending a `code` a second time, with the right verifier, ends the connection too.
- A refresh token works for 90 days from when it was given out.

`/oauth/revoke` disconnects. Revoking any live token, access or refresh, ends the whole connection with every token it has. Never revoke an old token to tidy up: let it expire.

Let one worker refresh at a time, and store the newest pair. If two refresh with the same token, both get an answer but only the later pair works. When a refresh answers `invalid_grant`, another worker may have been first, and then the connection is fine. So wait a few seconds and read the stored refresh token again. If it has changed, use the new pair and drop the old one. If it is still the one you sent, wait over a minute and send it once more. Only if that is refused too, ask the person to connect again.
