---
title: Get store sales
summary: "`GET /v1/store/sales`"
group: Reference
order: 107
---

What the brand's stores sold: one total, or a row for each day with anything stored. The same figures as `store_revenue` and `store_orders` in a report. Never more than 366 days.

Costs 1 request.

**Permission:** `store:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/store/sales?brand_id=BRAND_ID&since=2026-12-01&until=2026-12-07" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`, from `/v1/brands`. |
| `since` (required) | date | The first day, like `2026-12-01`. Not in the future. |
| `until` (required) | date | The last day, included. One in the future becomes today. |
| `group_by` | string | Send `day` for a row a day, earliest first. Leave it out for one total. |

## Answer: 200

The sales.

| Field | Type | About |
|---|---|---|
| `currency` | string | The currency of every amount here. |
| `since` | date | The first day covered. Later than you asked when the plan's history starts later. |
| `until` | date | The last day covered. Today when you asked for a later one. |
| `data_updated_at` | date-time or null | The oldest last sync among the accounts in this answer, in UTC. Null if one of them never finished a sync, or there are none. |
| `excluded_platforms` | list | Platforms this brand has connected in AdFunnl that aren't available here. They are in no row and no total. |
| `not_synced[]` | list | The days no finished sync has read, for each account in this answer. Figures over them are what is known so far. Usually includes today until the day's first sync. |
| `not_synced[].account_id` | string |  |
| `not_synced[].platform` | string |  |
| `not_synced[].since` | date | The first day. |
| `not_synced[].until` | date | The last day, included. |
| `history_limited` | boolean | Only there, and true, when the plan's history starts later than the `since` you sent. |
| `data[]` | list |  |
| `data[].day` | date | With `group_by=day` only. |
| `data[].store_revenue` | number or null | What the brand's stores sold, by their daily totals. Null when these days weren't read. |
| `data[].store_orders` | number or null | Orders in those stores. Null when these days weren't read. |
| `next_cursor` | null | Always null. Sales are never paged. |

```json
{
  "data": [
    {
      "store_revenue": 18240.75,
      "store_orders": 96
    }
  ],
  "currency": "SAR",
  "since": "2026-12-01",
  "until": "2026-12-07",
  "data_updated_at": "2026-12-22T09:20:00Z",
  "excluded_platforms": [
    "other_ads"
  ],
  "not_synced": [],
  "next_cursor": null
}
```

## Errors

| Status | Code | Message |
|---|---|---|
| 400 | `invalid_request` | The request can't be read. Check its encoding and parameters. |
| 400 | `unknown_parameter` | There is no parameter "compaign_id" here. |
| 400 | `brand_id_required` | Send brand_id. GET /v1/brands lists the brands this connection can read. |
| 400 | `invalid_date_range` | The dates can't be used: that is more than 366 days. |
| 400 | `invalid_group_by` | group_by is day, or left out. |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 409 | `store_not_connected` | This brand has no connected store that can be read here. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
| 503 | `currency_unavailable` | The amounts can't be given in one currency: exchange rates can't be read right now. |
