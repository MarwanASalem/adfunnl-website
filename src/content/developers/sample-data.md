---
title: Sample data
summary: What an app in development reads, and what changes when it is approved.
group: Guides
order: 2
---

A new app is **in development**. It can be connected to one workspace only: the sample workspace of its own developer account. It can't be connected to a customer, whatever address you send them.

## What is in it

- Two invented brands, each with ad accounts and a store. Their ids, accounts and currencies are on the portal's **Sample data** page.
- The last 90 days, up to yesterday. A new day is added every night.
- Audience splits, such as age or country, for the last 30 days only.

The API reads the sample the way it reads a customer's workspace, so code that works here works there. Limits are lower: see [Limits](/developers/limits).

## When it isn't ready

The figures are made when you join, which takes about a minute. After 30 days without a visit to the portal or a call they are removed, and your next call has them made again. Meanwhile calls for figures answer 503 `sample_not_ready`: wait and try again. Brands, accounts and your connection stay, with the same ids.

## Reading customers' data

AdFunnl reviews an app before customers can connect it: see [Getting your app approved](/developers/getting-approved). Approval changes nothing in your code. The same app, client id and calls start working for the workspaces of the people who connect it.
