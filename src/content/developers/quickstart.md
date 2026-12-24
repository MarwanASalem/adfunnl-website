---
title: Quickstart
summary: From a new developer account to a first answer from the API, on sample data.
group: Guides
order: 1
---

You need a developer account. They are by invitation for now: write to support@adfunnl.com and say what you want to build. An account comes with invented brands to call the API on, so nothing here touches a real business.

## 1. Register an app

In the [developer portal](https://app.adfunnl.com/developers), choose **New app**. Give it a name, the address people come back to after they approve it, and the permissions it needs. For a first try on your own computer, `http://localhost:3000/callback` is a good address.

You get a client id and a secret. The secret is shown once: keep it on your server, never in a web page, a mobile app or your code repository.

## 2. Send yourself to approve it

Make a random `code_verifier`, and a `code_challenge` from it:

```bash
VERIFIER=$(openssl rand -hex 32)
CHALLENGE=$(printf %s "$VERIFIER" | openssl dgst -sha256 -binary | openssl base64 | tr '+/' '-_' | tr -d '=')
```

Print the address to open, with your own client id in it:

```bash
echo "https://api.adfunnl.com/oauth/authorize?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fcallback&scope=brands%3Aread%20reports%3Aread&code_challenge=$CHALLENGE&code_challenge_method=S256&state=$(openssl rand -hex 16)"
```

Open it in a browser where you are signed in to the portal. Approve it for your sample workspace. Your browser goes to your address with a `code` in it. It doesn't matter if nothing answers there yet: copy the code from the address bar. It works once, for 10 minutes.

The app's own page in the portal has this address and the next command filled in for you.

## 3. Exchange the code

```bash
curl -X POST https://api.adfunnl.com/oauth/token \
  -d grant_type=authorization_code \
  -d code=THE_CODE \
  --data-urlencode "redirect_uri=http://localhost:3000/callback" \
  -d client_id=YOUR_CLIENT_ID \
  -d client_secret=YOUR_SECRET \
  -d code_verifier="$VERIFIER"
```

The answer has an `access_token`, which lasts one hour, and a `refresh_token` to get the next one with.

## 4. Call the API

```bash
curl https://api.adfunnl.com/v1/brands \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Take a brand's `id` from the answer and ask for its figures:

```bash
curl "https://api.adfunnl.com/v1/reports?brand_id=BRAND_ID&since=2026-12-01&until=2026-12-07&group_by=day" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

## Or start from a whole app

These do all of the above and stay connected, in one file with nothing to install: [app.mjs](https://www.adfunnl.com/developers/examples/app.mjs) for Node 20 or later, [app.py](https://www.adfunnl.com/developers/examples/app.py) for Python 3.10 or later. Give your app the address `http://localhost:3000/callback`, then:

```bash
export ADFUNNL_CLIENT_ID=YOUR_CLIENT_ID
export ADFUNNL_CLIENT_SECRET=YOUR_SECRET
node app.mjs   # or: python3 app.py
```

Open the address it prints and connect it. It shows each brand's spend and ROAS for the last 7 days.

## Next

- [Connecting](/developers/connecting) explains how to stay connected. Read it before you store a token.
- [Reading the figures](/developers/reading-the-figures) explains what the numbers mean, and what `null` does.
- If a call fails, the app's **Usage** page in the portal finds it by its `request_id`.
