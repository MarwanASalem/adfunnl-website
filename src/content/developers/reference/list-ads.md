---
title: List a campaign's ads
summary: "`GET /v1/ads`"
group: Reference
order: 106
---

The ads of one campaign that ran on these days, most spent first, with their results. Never more than 366 days, or 93 days with `group_by=day`.

Results below a campaign are stored apart from the campaign's own, so they can be missing: `ad_data_missing` names those days.

Costs 5 requests.

**Permission:** `campaigns:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/ads?brand_id=BRAND_ID&campaign_id=CAMPAIGN_ID&since=2026-12-01&until=2026-12-07" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`, from `/v1/brands`. |
| `campaign_id` (required) | string | A `campaign_id` from `/v1/campaigns`. One of the brand's campaigns that had nothing in these days gives an empty list. |
| `since` (required) | date | The first day, like `2026-12-01`. Not in the future. |
| `until` (required) | date | The last day, included. One in the future becomes today. |
| `metrics` | list | Which figures, separated by commas. Rows have them in this order, after what the row is about. Any of `spend`, `impressions`, `clicks`, `ctr`, `cpc`, `cpm`, `reach`, `frequency`, `conversions`, `purchases`, `revenue`, `roas`, `cost_per_purchase`, `leads`, `cost_per_lead`, `messages_started`, `cost_per_message`, `add_to_cart`, `initiate_checkout`, `video_views`, `installs`. Usually `spend`, `impressions`, `clicks`, `purchases`, `revenue`, `roas`. |
| `group_by` | string | Send `day` for a row for each item and day. Leave it out for one row an item. |
| `account_id` | string | Only this account, by its `id` from `/v1/accounts`. It has to be one with the figures asked for. A store's account has no campaigns: in `/v1/campaigns` it is `invalid_platform`. In reports, a store's account with a metric that comes from ads, or the reverse, is `invalid_metrics`. A `campaign_id` is never found in a store's account. |
| `platform` | list | Only these platforms, separated by commas, by the names in the brand's `platforms`. One this endpoint has no figures from is `invalid_platform`. Reports have figures from ad platforms and from stores. There, asking only for stores with a metric that comes from ads, or the reverse, is `invalid_metrics`. The usual `metrics` come from ads, so for a store name `store_revenue` or `store_orders`. |
| `limit` | integer | Rows on a page. It may be different on each page. From 1 to 200. Usually `50`. |
| `cursor` | string | The `next_cursor` of the page before. Send every other parameter as it was. Leave it out for the first page. |

## Answer: 200

One page of ads.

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
| `next_cursor` | string or null | Send it as `cursor` for the next page. Null on the last one. |
| `ad_data_missing[]` | list | Days on which the campaign ran and nothing below it is stored, so these rows add up to less than the campaign. A day with only some of its ads stored isn't named. |
| `ad_data_missing[].account_id` | string |  |
| `ad_data_missing[].platform` | string |  |
| `ad_data_missing[].since` | date | The first day. |
| `ad_data_missing[].until` | date | The last day, included. |
| `data[]` | list |  |
| `data[].day` | date | With `group_by=day` only. |
| `data[].campaign_id` | string | The platform's own id. |
| `data[].campaign_name` | string or null | Null when it has none stored. |
| `data[].platform` | string |  |
| `data[].account_id` | string | The account it is in. Two accounts can have the same campaign id. |
| `data[].ad_id` | string | The platform's own id. |
| `data[].ad_name` | string or null |  |
| `data[].ad_set_id` | string or null | Null when the platform didn't say. |
| `data[].ad_set_name` | string or null |  |
| `data[].thumbnail_url` | string or null | A picture of the ad, as the platform gave it at some past sync. Many of these links stop working after a day or more, so fetch it soon and expect it to fail. Null when there is none. |
| `data[].spend` | number | What the ads cost. |
| `data[].impressions` | number | Times the ads were shown. |
| `data[].clicks` | number | Clicks, as each platform counts them. |
| `data[].ctr` | number or null | Clicks for each 100 impressions: 1.5 is 1.5%. |
| `data[].cpc` | number or null | Spend for each click. |
| `data[].cpm` | number or null | Spend for each 1,000 impressions. |
| `data[].reach` | number or null | People reached. Often counts someone more than once: see [Reading the figures](/developers/reading-the-figures). |
| `data[].frequency` | number or null | `impressions` for each of `reach`: too low when `reach` counts people more than once. |
| `data[].conversions` | number | The conversions a platform reports, of any kind it counts. Can have decimals. |
| `data[].purchases` | number | Purchases the platform claims. Can have decimals. |
| `data[].revenue` | number or null | What those purchases were worth by the platform's own claim. Not the store's revenue. |
| `data[].roas` | number or null | `revenue` for each unit of `spend`. |
| `data[].cost_per_purchase` | number or null | Spend for each purchase. |
| `data[].leads` | number | People who left their details. |
| `data[].cost_per_lead` | number or null | Spend for each lead. |
| `data[].messages_started` | number or null | Conversations people started. |
| `data[].cost_per_message` | number or null | Spend for each conversation. |
| `data[].add_to_cart` | number or null | Times something was added to a cart. |
| `data[].initiate_checkout` | number or null | Times a checkout was started. |
| `data[].video_views` | number | Video views, as each platform counts them. |
| `data[].installs` | number or null | App installs. |

```json
{
  "data": [
    {
      "ad_id": "120210000000000021",
      "ad_name": "Boots video",
      "ad_set_id": "120210000000000011",
      "ad_set_name": "Riyadh 25-34",
      "campaign_id": "120210000000000001",
      "campaign_name": "Winter sale",
      "platform": "example_ads",
      "account_id": "acc_Tz3vB9kXq2RfH7yd",
      "thumbnail_url": "https://cdn.example.com/boots.jpg",
      "spend": 500,
      "impressions": 31000,
      "clicks": 610,
      "purchases": 18,
      "revenue": 2150,
      "roas": 4.3
    }
  ],
  "currency": "SAR",
  "since": "2026-12-01",
  "until": "2026-12-07",
  "data_updated_at": "2026-12-22T09:14:00Z",
  "excluded_platforms": [
    "other_ads"
  ],
  "not_synced": [],
  "next_cursor": null,
  "ad_data_missing": [
    {
      "account_id": "acc_Tz3vB9kXq2RfH7yd",
      "platform": "example_ads",
      "since": "2026-12-03",
      "until": "2026-12-04"
    }
  ]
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
| 400 | `invalid_metrics` | store_revenue can't be grouped by platform, only by day or not at all. |
| 400 | `invalid_group_by` | group_by is day, or left out. |
| 400 | `invalid_platform` | There are no figures here from a platform "example". |
| 400 | `campaign_id_required` | Send campaign_id. GET /v1/campaigns lists the brand's campaigns. |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 403 | `platform_not_available` | Data from other_ads isn't available through the API. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 404 | `account_not_found` | No account with this id is available for this brand. |
| 404 | `campaign_not_found` | No campaign with this id is available for this brand. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
| 503 | `currency_unavailable` | The amounts can't be given in one currency: exchange rates can't be read right now. |
