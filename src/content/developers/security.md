---
title: Keeping it safe
summary: What to store where, and what to do when something leaks.
group: Guides
order: 10
---

Your app holds access to other people's businesses. This is what we expect of it.

## Secrets and tokens

- Call the API from your server only. A web page or mobile app can't keep a secret, and people can read any token in it.
- Store refresh tokens encrypted, and give only the code that needs them access.
- Keep tokens and secrets out of logs, error reports, web addresses and your code repository. Our secrets start with `adfs_`, so scanners can find one.
- Ask only for the permissions you use. People see each one before they approve.

## Signing people in

- Send a new, random `state` each time, and refuse a return whose `state` you didn't send.
- Keep the `code_verifier` in that person's session on your server.
- Tie the connection to the person who started it, not to whoever opens the return address.

## Changing a secret

On the app's **Keys** page, make a new one. The old one keeps working for 24 hours, so you can put the new one in place first. Stop the old one sooner once nothing uses it. Two is the most that work at once.

## If something leaked

- **A secret:** make a new one and stop the old one at once.
- **Someone's tokens:** end that connection with `/oauth/revoke`, and ask the person to connect again.

Then write to support@adfunnl.com and say what leaked and when.

## When someone leaves

When a person disconnects your app or closes their account with you, call `/oauth/revoke` and delete what you stored about their business.
