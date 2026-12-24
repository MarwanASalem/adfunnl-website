---
title: Get a brand
summary: "`GET /v1/brands/{brand_id}`"
group: Reference
order: 101
---

One brand, as in the list.

Costs 1 request.

**Permission:** `brands:read`

## Request

```bash
curl "https://api.adfunnl.com/v1/brands/BRAND_ID" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

### Parameters

| Name | Type | About |
|---|---|---|
| `brand_id` (required) | string | A brand's `id`. |

## Answer: 200

The brand.

| Field | Type | About |
|---|---|---|
| `data` | object |  |
| `data.id` | string | Send it as `brand_id`. |
| `data.name` | string |  |
| `data.currency` | string | The currency every amount about this brand is in. The business can change it. |
| `data.platforms` | list | The connected platforms you can read here. |
| `data.excluded_platforms` | list | Platforms this brand has connected in AdFunnl that aren't available here. They are in no row and no total. |

```json
{
  "data": {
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
}
```

## Errors

| Status | Code | Message |
|---|---|---|
| 400 | `invalid_request` | The request can't be read. Check its encoding and parameters. |
| 400 | `unknown_parameter` | There is no parameter "compaign_id" here. |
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
