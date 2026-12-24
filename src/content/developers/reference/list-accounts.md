---
title: List a brand's accounts
summary: "`GET /v1/accounts`"
group: Reference
order: 102
---

The ad accounts and stores connected to a brand, on the platforms that can be read here, by name. Accounts that no longer update are listed too: their past figures still count.

Costs 1 request.

**Permission:** `brands:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/accounts?brand_id=BRAND_ID" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`, from `/v1/brands`. |
| `limit` | integer | Rows on a page. It may be different on each page. From 1 to 200. Usually `50`. |
| `cursor` | string | The `next_cursor` of the page before. Send every other parameter as it was. Leave it out for the first page. |

## Answer: 200

One page of accounts.

| Field | Type | About |
|---|---|---|
| `data[]` | list |  |
| `data[].id` | string | Send it as `account_id`. |
| `data[].name` | string | As the platform gives it. Where a platform has no names for accounts, it can be an id, a user name or a web address. |
| `data[].platform` | string |  |
| `data[].currency` | string or null | The account's own currency. Figures are converted from it. Null when it isn't known yet: then figures for the brand answer `currency_unavailable`. |
| `data[].timezone` | string or null | The time zone the account's days are in, like `Asia/Riyadh`. Null when the platform doesn't say. |
| `data[].active` | boolean | Whether it still updates. One that doesn't keeps its past figures. |
| `data[].data_updated_at` | date-time or null | When its last sync finished, in UTC. Null before the first. |
| `excluded_platforms` | list | Platforms this brand has connected in AdFunnl that aren't available here. They are in no row and no total. |
| `next_cursor` | string or null | Send it as `cursor` for the next page. Null on the last one. |

```json
{
  "data": [
    {
      "id": "acc_Tz3vB9kXq2RfH7yd",
      "name": "Example Shoes KSA",
      "platform": "example_ads",
      "currency": "SAR",
      "timezone": "Asia/Riyadh",
      "active": true,
      "data_updated_at": "2026-12-22T09:14:00Z"
    }
  ],
  "excluded_platforms": [
    "other_ads"
  ],
  "next_cursor": null
}
```

## Errors

| Status | Code | Message |
|---|---|---|
| 400 | `invalid_request` | The request can't be read. Check its encoding and parameters. |
| 400 | `unknown_parameter` | There is no parameter "compaign_id" here. |
| 400 | `invalid_limit` | limit is a whole number from 1 to 200. |
| 400 | `invalid_cursor` | This cursor isn't for this request. Send it with the parameters of the page it came from, or start again without it. |
| 400 | `cursor_expired` | The list has changed since this cursor was made. Start it again without a cursor. |
| 400 | `brand_id_required` | Send brand_id. GET /v1/brands lists the brands this connection can read. |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
