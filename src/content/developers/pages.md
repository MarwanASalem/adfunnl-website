---
title: Pages
summary: Reading long lists to the end.
group: Guides
order: 7
---

Lists come in pages. While `next_cursor` isn't null there is more: send it as `cursor`, with every other parameter as it was. Only `limit` may change. A cursor works only for the connection and the request it was made for.

If the list changes while you read it, for example because an account synced, the next page answers `cursor_expired`: start again without a cursor and drop the pages you have. To avoid it, ask for 200 rows a page, end the days a week or more ago for anything long, read recent days separately, and ask for one `account_id` at a time.
