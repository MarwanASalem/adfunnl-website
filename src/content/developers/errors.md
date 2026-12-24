---
title: Errors
summary: The shape of an error, and every code.
group: Guides
order: 9
---

An error has a status and this body:

    { "error": { "code": "brand_not_found", "message": "…", "request_id": "…" } }

Act on `code`: one never changes its meaning. `message` is for you, not for your users, and can change. `request_id` is also in the `X-Request-Id` header of every answer. Keep it, and give it to us when you ask about a call. We make it ourselves: one you send is ignored.

Any other address, and any method but GET, is 404 `not_found`. An unknown parameter is `unknown_parameter`, so that a mistyped filter can't answer with more than you asked for. Handle a code you don't know by its status.

## Every code

| Status | Code | Message |
|---|---|---|
| 400 | `brand_id_required` | Send brand_id. GET /v1/brands lists the brands this connection can read. |
| 400 | `campaign_id_required` | Send campaign_id. GET /v1/campaigns lists the brand's campaigns. |
| 400 | `cursor_expired` | The list has changed since this cursor was made. Start it again without a cursor. |
| 400 | `invalid_cursor` | This cursor isn't for this request. Send it with the parameters of the page it came from, or start again without it. |
| 400 | `invalid_date_range` | The dates can't be used: that is more than 366 days. |
| 400 | `invalid_group_by` | group_by is day, or left out. |
| 400 | `invalid_limit` | limit is a whole number from 1 to 200. |
| 400 | `invalid_metrics` | store_revenue can't be grouped by platform, only by day or not at all. |
| 400 | `invalid_platform` | There are no figures here from a platform "example". |
| 400 | `invalid_request` | The request can't be read. Check its encoding and parameters. |
| 400 | `too_many_orders` | There are more than 50000 orders in these days, the most one call can read. Ask for fewer days. |
| 400 | `unknown_parameter` | There is no parameter "compaign_id" here. |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `app_suspended` | This app is suspended. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `platform_not_available` | Data from other_ads isn't available through the API. |
| 404 | `account_not_found` | No account with this id is available for this brand. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 404 | `campaign_not_found` | No campaign with this id is available for this brand. |
| 409 | `attribution_not_enabled` | This brand's store has no order attribution: it is turned off, or the version this workspace has doesn't cover this kind of store. See the Attribution page in the app. |
| 409 | `products_not_available` | This brand's store keeps no product sales. |
| 409 | `store_not_connected` | This brand has no connected store that can be read here. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `currency_unavailable` | The amounts can't be given in one currency: exchange rates can't be read right now. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
