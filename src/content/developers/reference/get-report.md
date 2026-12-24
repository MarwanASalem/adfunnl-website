---
title: Get a report
summary: "`GET /v1/reports`"
group: Reference
order: 103
---

A brand's figures over some days: in total, by day, by platform, by both, or by one audience split. Never more than 366 days. Not paged: all rows are in one answer.

Figures from ad platforms and from stores are read apart. `store_revenue` and `store_orders` are the stores'; all other metrics are the ad platforms'. Asking only for platforms or accounts that can't have a metric is `invalid_metrics`.

- **In total** there is one row, or none if the brand has no account that could have these figures.
- **By day** there is a row for each day with anything stored, earliest first. A day without a row that isn't in `not_synced` had nothing.
- **By platform** only ad platforms with something stored have rows, most spent first. By `day,platform` they are in order of day, then platform name. Store metrics can't be grouped by platform or by an audience split.
- **By audience split** the rows can add up to less than the total, as platforms don't split everything. `platforms_without_split` and `platforms_partly_split` say which fall short. Most spent first.

Costs 1 request, or 5 with an audience split.

**Permission:** `reports:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/reports?brand_id=BRAND_ID&since=2026-12-01&until=2026-12-07" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`, from `/v1/brands`. |
| `since` (required) | date | The first day, like `2026-12-01`. Not in the future. |
| `until` (required) | date | The last day, included. One in the future becomes today. |
| `metrics` | list | Which figures, separated by commas. Rows have them in this order, after what the row is about. Any of `spend`, `impressions`, `clicks`, `ctr`, `cpc`, `cpm`, `reach`, `frequency`, `conversions`, `purchases`, `revenue`, `roas`, `cost_per_purchase`, `leads`, `cost_per_lead`, `messages_started`, `cost_per_message`, `add_to_cart`, `initiate_checkout`, `video_views`, `installs`, `store_revenue`, `store_orders`. Usually `spend`, `impressions`, `clicks`, `purchases`, `revenue`, `roas`. |
| `group_by` | string | What each row is about. Leave it out for one total. `day,platform` can also be sent as `platform,day`. The others are audience splits, and can't be combined with anything. `placement` is where in the app or site the ad was shown, `publisher_platform` in which app or network, `device` the kind of device and `device_os` its system. One of `day`, `platform`, `day,platform`, `age`, `gender`, `device`, `device_os`, `placement`, `publisher_platform`, `region`, `country`. |
| `account_id` | string | Only this account, by its `id` from `/v1/accounts`. It has to be one with the figures asked for. A store's account has no campaigns: in `/v1/campaigns` it is `invalid_platform`. In reports, a store's account with a metric that comes from ads, or the reverse, is `invalid_metrics`. A `campaign_id` is never found in a store's account. |
| `platform` | list | Only these platforms, separated by commas, by the names in the brand's `platforms`. One this endpoint has no figures from is `invalid_platform`. Reports have figures from ad platforms and from stores. There, asking only for stores with a metric that comes from ads, or the reverse, is `invalid_metrics`. The usual `metrics` come from ads, so for a store name `store_revenue` or `store_orders`. |

## Answer: 200

The report.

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
| `data[].day` | date |  |
| `data[].platform` | string |  |
| `data[].age` | string or null | An age range. Null, here and in the other splits, is what the platform couldn't place. |
| `data[].gender` | string or null |  |
| `data[].device` | string or null |  |
| `data[].device_os` | string or null |  |
| `data[].placement` | string or null |  |
| `data[].publisher_platform` | string or null |  |
| `data[].region` | string or null | Comes with `country`, as two countries can have regions of the same name. |
| `data[].country` | string or null | In capitals, normally a two-letter code. Also in rows by region. |
| `data[].spend` | number or null | What the ads cost. |
| `data[].impressions` | number or null | Times the ads were shown. |
| `data[].clicks` | number or null | Clicks, as each platform counts them. |
| `data[].ctr` | number or null | Clicks for each 100 impressions: 1.5 is 1.5%. |
| `data[].cpc` | number or null | Spend for each click. |
| `data[].cpm` | number or null | Spend for each 1,000 impressions. |
| `data[].reach` | number or null | People reached. Often counts someone more than once: see [Reading the figures](/developers/reading-the-figures). |
| `data[].frequency` | number or null | `impressions` for each of `reach`: too low when `reach` counts people more than once, too high when the figure holds platforms that give no reach. |
| `data[].conversions` | number or null | The conversions a platform reports, of any kind it counts. Can have decimals. |
| `data[].purchases` | number or null | Purchases the platform claims. Can have decimals. |
| `data[].revenue` | number or null | What those purchases were worth by the platform's own claim. Not the store's revenue. |
| `data[].roas` | number or null | `revenue` for each unit of `spend`. |
| `data[].cost_per_purchase` | number or null | Spend for each purchase. |
| `data[].leads` | number or null | People who left their details. |
| `data[].cost_per_lead` | number or null | Spend for each lead. |
| `data[].messages_started` | number or null | Conversations people started. |
| `data[].cost_per_message` | number or null | Spend for each conversation. |
| `data[].add_to_cart` | number or null | Times something was added to a cart. |
| `data[].initiate_checkout` | number or null | Times a checkout was started. |
| `data[].video_views` | number or null | Video views, as each platform counts them. |
| `data[].installs` | number or null | App installs. |
| `data[].store_revenue` | number or null | What the brand's stores sold, by their daily totals. Not to be added to `revenue`: it is the same orders. |
| `data[].store_orders` | number or null | Orders in those stores. |
| `next_cursor` | null | Always null. A report is never paged. |
| `platforms_without_split` | list | With an audience split only. Platforms that ran ads on these days and have nothing for this split, so what they spent is in no row. |
| `platforms_partly_split` | list | With an audience split only. Platforms whose rows for this split add up to less than they spent. |

```json
{
  "data": [
    {
      "day": "2026-12-01",
      "platform": "example_ads",
      "spend": 1250.5,
      "purchases": 41,
      "roas": 3.8
    }
  ],
  "currency": "SAR",
  "since": "2026-12-01",
  "until": "2026-12-01",
  "data_updated_at": "2026-12-22T09:14:00Z",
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
| 400 | `invalid_metrics` | store_revenue can't be grouped by platform, only by day or not at all. |
| 400 | `invalid_group_by` | group_by is day, or left out. |
| 400 | `invalid_platform` | There are no figures here from a platform "example". |
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 403 | `platform_not_available` | Data from other_ads isn't available through the API. |
| 404 | `brand_not_found` | No brand with this id is available to this connection. |
| 404 | `account_not_found` | No account with this id is available for this brand. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
| 503 | `currency_unavailable` | The amounts can't be given in one currency: exchange rates can't be read right now. |
