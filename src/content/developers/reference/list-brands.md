---
title: List brands
summary: "`GET /v1/brands`"
group: Reference
order: 100
---

The brands this connection can read: those that were approved, that the person who approved can still see, and that aren't archived. In the order the workspace gives them.

Costs 1 request.

**Permission:** `brands:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/brands" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `limit` | integer | Rows on a page. It may be different on each page. From 1 to 200. Usually `50`. |
| `cursor` | string | The `next_cursor` of the page before. Send every other parameter as it was. Leave it out for the first page. |

## Answer: 200

One page of brands.

| Field | Type | About |
|---|---|---|
| `data[]` | list |  |
| `data[].id` | string | Send it as `brand_id`. |
| `data[].name` | string |  |
| `data[].currency` | string | The currency every amount about this brand is in. The business can change it. |
| `data[].platforms` | list | The connected platforms you can read here. |
| `data[].excluded_platforms` | list | Platforms this brand has connected in AdFunnl that aren't available here. They are in no row and no total. |
| `next_cursor` | string or null | Send it as `cursor` for the next page. Null on the last one. |

```json
{
  "data": [
    {
      "id": "br_8fK2xQ7mPz4LwN1c",
      "name": "Example Shoes",
      "currency": "SAR",
      "platforms": [
        "example_ads",
        "example_store"
      ],
      "excluded_platforms": [
        "other_ads"
      ]
    }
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
| 401 | `invalid_token` | Send a valid access token in the Authorization header: Bearer <token>. |
| 403 | `missing_scope` | This needs the store:read permission, which this connection doesn't have. |
| 403 | `plan_required` | This workspace's plan doesn't include the API. |
| 403 | `app_suspended` | This app is suspended. |
| 429 | `rate_limited` | Too many calls: over connection_minute. Try again in 12 s. |
| 500 | `internal_error` | Something went wrong on our side. Please try again. |
| 503 | `query_timeout` | This took too long to read. Ask for less, or try again. |
| 503 | `limiter_unavailable` | The API can't take calls right now. Try again in a moment. |
| 503 | `sample_not_ready` | The sample data is being prepared, which takes a minute. If this goes on, look at Sample data in the developer portal. |
