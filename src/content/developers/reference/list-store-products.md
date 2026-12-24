---
title: List products sold
summary: "`GET /v1/store/products`"
group: Reference
order: 108
---

What each product sold on these days, highest `gross_revenue` first. A row is one product of one store: two stores can use one id for different products. Never more than 366 days.

Costs 1 request.

**Permission:** `store:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/store/products?brand_id=BRAND_ID&since=2026-12-01&until=2026-12-07" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`, from `/v1/brands`. |
| `since` (required) | date | The first day, like `2026-12-01`. Not in the future. |
| `until` (required) | date | The last day, included. One in the future becomes today. |
| `limit` | integer | Rows on a page. It may be different on each page. From 1 to 200. Usually `50`. |
| `cursor` | string | The `next_cursor` of the page before. Send every other parameter as it was. Leave it out for the first page. |

## Answer: 200

One page of products.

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
| `data[].product_id` | string | The store's own id. |
| `data[].product_name` | string or null | Its name now, or the one it was sold under. |
| `data[].platform` | string |  |
| `data[].account_id` | string | The store. |
| `data[].units` | integer | How many were sold. |
| `data[].orders` | integer | How many orders it was in. An order with two products is in both rows, so don't add these up. |
| `data[].gross_revenue` | number | Before refunds. |
| `data[].refunds` | number |  |
| `data[].net_revenue` | number | `gross_revenue` less `refunds`. |
| `next_cursor` | string or null | Send it as `cursor` for the next page. Null on the last one. |
| `products_missing[]` | list | Days on which a store sold something and none of its products are stored, so these rows are short of them. |
| `products_missing[].account_id` | string |  |
| `products_missing[].platform` | string |  |
| `products_missing[].since` | date | The first day. |
| `products_missing[].until` | date | The last day, included. |

```json
{
  "data": [
    {
      "product_id": "7712",
      "product_name": "Leather boots",
      "platform": "example_store",
      "account_id": "acc_Lm5cW8nJs1DgV4pe",
      "units": 31,
      "orders": 28,
      "gross_revenue": 9300,
      "refunds": 300,
      "net_revenue": 9000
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
  "next_cursor": null,
  "products_missing": []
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
| 400 | `invalid_date_range` | The dates can't be used: that is more than 366 days. |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 409 | `store_not_connected` | This brand has no connected store that can be read here. |
| 409 | `products_not_available` | This brand's store keeps no product sales. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
| 503 | `currency_unavailable` | The amounts can't be given in one currency: exchange rates can't be read right now. |
