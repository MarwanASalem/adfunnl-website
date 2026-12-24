---
title: Brands first
summary: Every call is about one brand. How to find it.
group: Guides
order: 5
---

Every call but `/v1/brands` is about one brand. Read `/v1/brands`, then send a brand's `id` as `brand_id`. A brand, account or campaign your connection can't read gets the same 404 as one that doesn't exist.

Which platforms can be read here is decided for each platform. A brand's `platforms` are the ones you can read; its `excluded_platforms` are connected in AdFunnl but not available here. An excluded platform is in no row and no total, so your totals can be lower than the ones the person sees in AdFunnl. Asking for one by name is `platform_not_available`.
