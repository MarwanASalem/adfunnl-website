---
title: Get what brought the orders
summary: "`GET /v1/store/attribution`"
group: Reference
order: 109
---

The store's orders on these days, by what brought the customer: an ad platform and its campaigns, or another channel. Each order is counted once, for the last visit known before it. Cancelled orders aren't counted. Never more than 366 days, nor more than 50,000 orders: over that it is `too_many_orders`, so ask for fewer days.

- **Revenue here is after refunds** and counts the orders stored for attribution. `store_revenue` in reports and sales is the store's own daily total. The two differ for the same days.
- **It adds up.** `orders` of all `platforms`, all `channels` and `unavailable_platforms` make exactly `store.orders`. Each `revenue` is rounded by itself, so together they can be a cent or so off `store.revenue`.
- **Only orders AdFunnl has.** They are kept from when attribution was turned on. `orders_missing` names days on which a store sold something and no order is stored.
- **Some orders come from a tag on the store's site**, which anyone can send to. They aren't checked, so made-up ones count too, also towards the 50,000.
- **Orders whose origin can't be told apart.** An order brought by a platform that isn't available here is in `unavailable_platforms`, or in a channel such as `other_paid` when AdFunnl doesn't recognise the platform.

Costs 5 requests.

**Permission:** `store:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/store/attribution?brand_id=BRAND_ID&since=2026-12-01&until=2026-12-07" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`, from `/v1/brands`. |
| `since` (required) | date | The first day, like `2026-12-01`. Not in the future. |
| `until` (required) | date | The last day, included. One in the future becomes today. |

## Answer: 200

The orders and what brought them.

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
| `data` | object |  |
| `data.store` | object | All the orders counted. |
| `data.store.orders` | integer or null | Null when there are none and some days weren't read or have orders missing. |
| `data.store.revenue` | number or null | After refunds. Null when `orders` is. |
| `data.platforms[]` | list | Ad platforms that spent or brought orders, highest `revenue` first. |
| `data.platforms[].orders` | integer | Orders this brought to the store. |
| `data.platforms[].revenue` | number | What those orders were worth, after refunds. |
| `data.platforms[].platform_purchases` | number or null | The purchases the platform claims. |
| `data.platforms[].platform_revenue` | number or null | The revenue the platform claims. Null when it doesn't report any. |
| `data.platforms[].platform_roas` | number or null | `platform_revenue` for each unit of `spend`. |
| `data.platforms[].roas` | number or null | The store's `revenue` for each unit of `spend`. Null when nothing was spent or that isn't known. |
| `data.platforms[].platform` | string |  |
| `data.platforms[].spend` | number or null | All it spent on these days. Null when that isn't known, for example when it brought orders but no account of it is connected. |
| `data.platforms[].unmatched` | object | Orders the platform brought that couldn't be matched to one of its campaigns. Part of `orders`. |
| `data.platforms[].unmatched.orders` | integer |  |
| `data.platforms[].unmatched.revenue` | number | After refunds. |
| `data.platforms[].campaigns[]` | list | The platform's campaigns that ran on these days, also those that brought no order. See `cut_short`. |
| `data.platforms[].campaigns[].orders` | integer | Orders this brought to the store. |
| `data.platforms[].campaigns[].revenue` | number | What those orders were worth, after refunds. |
| `data.platforms[].campaigns[].platform_purchases` | number | The purchases the platform claims. |
| `data.platforms[].campaigns[].platform_revenue` | number or null | The revenue the platform claims. Null when it doesn't report any. |
| `data.platforms[].campaigns[].platform_roas` | number or null | `platform_revenue` for each unit of `spend`. |
| `data.platforms[].campaigns[].roas` | number or null | The store's `revenue` for each unit of `spend`. Null when nothing was spent or that isn't known. |
| `data.platforms[].campaigns[].campaign_id` | string | The platform's own id. |
| `data.platforms[].campaigns[].campaign_name` | string or null |  |
| `data.platforms[].campaigns[].spend` | number |  |
| `data.channels[]` | list | Orders no ad platform known here brought. |
| `data.channels[].channel` | string | `organic_search` and `organic_social` are unpaid visits from a search engine or social network, `referral` a link on another site, `direct` a visit with no link before it, `other_paid` an ad on a platform AdFunnl doesn't recognise, `other` a tagged link it doesn't recognise. `unknown` is an order with no visit recorded. |
| `data.channels[].orders` | integer |  |
| `data.channels[].revenue` | number | After refunds. |
| `data.unavailable_platforms` | object | Orders brought by ad platforms that aren't available here, together. Which platform or campaign isn't said. |
| `data.unavailable_platforms.orders` | integer or null | Null when there are none and some days weren't read or have orders missing. |
| `data.unavailable_platforms.revenue` | number or null | After refunds. Null when `orders` is. |
| `data.orders_unconverted` | object | Orders sent by a tag on the store's site in a currency there is no rate for. They are in none of the other figures. |
| `data.orders_unconverted.orders` | integer |  |
| `next_cursor` | null | Always null. Attribution is never paged. |
| `model` | string | How orders are credited. The last visit gets all of it. |
| `store_account_ids` | list | The accounts of the stores whose orders are counted. Stores that were turned off aren't. A website whose tracking was stopped still is, for the orders its tag had sent. |
| `orders_missing[]` | list | Days on which a store sold something and no order is stored, so this answer is short of them. |
| `orders_missing[].account_id` | string |  |
| `orders_missing[].platform` | string |  |
| `orders_missing[].since` | date | The first day. |
| `orders_missing[].until` | date | The last day, included. |
| `cut_short` | list | Which lists were too long. Orders are matched to the first 200 campaigns, 200 ad sets and 500 ads, most spent first. When there are more, the rest are named here. Campaigns left out aren't in `campaigns`, though their platform's `spend` and claims include them, and an order one of them brought is in `unmatched` or in a channel. Ask for fewer days to have fewer of them. Any of `campaigns`, `ad_sets`, `ads`. |

```json
{
  "data": {
    "store": {
      "orders": 90,
      "revenue": 17100
    },
    "platforms": [
      {
        "platform": "example_ads",
        "spend": 1250.5,
        "orders": 34,
        "revenue": 6460,
        "roas": 5.17,
        "platform_purchases": 41,
        "platform_revenue": 4751.9,
        "platform_roas": 3.8,
        "unmatched": {
          "orders": 4,
          "revenue": 760
        },
        "campaigns": [
          {
            "campaign_id": "120210000000000001",
            "campaign_name": "Winter sale",
            "spend": 1250.5,
            "orders": 30,
            "revenue": 5700,
            "roas": 4.56,
            "platform_purchases": 41,
            "platform_revenue": 4751.9,
            "platform_roas": 3.8
          }
        ]
      }
    ],
    "channels": [
      {
        "channel": "direct",
        "orders": 40,
        "revenue": 7600
      }
    ],
    "unavailable_platforms": {
      "orders": 16,
      "revenue": 3040
    },
    "orders_unconverted": {
      "orders": 0
    }
  },
  "currency": "SAR",
  "since": "2026-12-01",
  "until": "2026-12-07",
  "data_updated_at": "2026-12-22T09:14:00Z",
  "excluded_platforms": [
    "other_ads"
  ],
  "not_synced": [],
  "next_cursor": null,
  "model": "last_click",
  "store_account_ids": [
    "acc_Lm5cW8nJs1DgV4pe"
  ],
  "orders_missing": [],
  "cut_short": []
}
```

## Errors

| Status | Code | Message |
|---|---|---|
| 400 | `invalid_request` | The request can't be read. Check its encoding and parameters. |
| 400 | `unknown_parameter` | There is no parameter "compaign_id" here. |
| 400 | `brand_id_required` | Send brand_id. GET /v1/brands lists the brands this connection can read. |
| 400 | `invalid_date_range` | The dates can't be used: that is more than 366 days. |
| 400 | `too_many_orders` | There are more than 50000 orders in these days, the most one call can read. Ask for fewer days. |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 409 | `store_not_connected` | This brand has no connected store that can be read here. |
| 409 | `attribution_not_enabled` | This brand's store has no order attribution: it is turned off, or the version this workspace has doesn't cover this kind of store. See the Attribution page in the app. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
| 503 | `currency_unavailable` | The amounts can't be given in one currency: exchange rates can't be read right now. |
