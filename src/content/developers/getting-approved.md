---
title: Getting your app approved
summary: What we ask before customers can connect your app, and what happens when
  you change it.
group: Guides
order: 12
---

A new app reads your [sample data](/developers/sample-data) only. Once we approve it, AdFunnl customers can connect it. Nothing changes in your code: the client id, the secret and the calls stay the same.

You send an app in on its **Review** tab in the [developer portal](https://app.adfunnl.com/developers).

## Before you send it

The tab lists what is still missing. You need:

- A website for the app.
- Return addresses that start with `https`. A `localhost` address has to go first.
- A successful call on your sample data in the last 30 days.
- A confirmed email address on your own login.

## What we ask

- **What your app does, and who it is for.** A few sentences that someone who has never seen it can follow.
- **Why it needs each permission.** One reason for each.
- **Your privacy policy and a support email.** Customers see both when they connect your app.
- **A short demo video.** Show someone signing in, and what your app does with the data. A link is enough.
- **Anything else we should know**, if there is something, such as a test login. Never your client secret.

## What we look at

We read your answers and watch the video. We check that the permissions fit what the app does, that the return addresses are yours, and that the name isn't someone else's. Ask only for what you use: a permission the app has never used on the sample is the first thing we ask about.

You get an email with the answer:

| Answer | What you do |
|---|---|
| Approved | Nothing. The version we read is the one customers get |
| Changes needed | Read the note, change what it says, and send it in again when you are ready |
| Not approved | Read the note. You can send a new app in again after 30 days |

While we are reading it, the app can't be changed. You can take it back at any time to change it.

## Changing an approved app

We approve a version of your app: its name, website, return addresses, permissions, privacy policy and support email. A change to any of these waits for a review, and customers keep the approved version until then. Their connections aren't interrupted.

Some things work at once:

- Removing a return address or a permission. Putting it back needs a review.
- Making a new secret, or stopping an old one.
- Deleting the app.

A new permission works for a customer once they connect your app again. Until then they keep what they agreed to.

Your company's name is shown to customers too. Once an app is with us or approved, write to support@adfunnl.com to change it.

## Keep a second app for testing

An approved app can't have a `localhost` address, and it isn't the place to try a new permission. Make a second app and leave it in development: it connects to your sample data, and you can change it as often as you like.
