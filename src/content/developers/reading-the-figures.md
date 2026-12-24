---
title: Reading the figures
summary: Currencies, days, zero and null, and which numbers not to add up.
group: Guides
order: 6
---

**Currency.** All amounts in an answer are in its `currency`, the brand's reporting currency. Amounts in other currencies are converted with the brand's own rate if it has one, or else with today's, for past days too. If something can't be converted the answer is `currency_unavailable`, never a mixed total.

**Rounding.** Figures are rounded to two decimals, each by itself, so rows can add up to a cent or so more or less than their total.

**Days.** `since` and `until` are both included. A figure belongs to a day of the account it comes from, normally midnight to midnight in the account's `timezone`. When that is null the zone isn't known, and the days are as the platform reports them. A brand's 1 December adds up each account's own 1 December, which can be different hours. Orders belong to the store's own day. An `until` in the future becomes today, on the clock of the workspace's owner.

**History.** A workspace's plan can limit how far back it reads. Then `since` in the answer is later than the one you sent and `history_limited` is true. When all of the days are too old, `since` is after `until` and `data` is empty. In `/v1/store/attribution` it is then an object whose totals are null and whose lists are empty.

**0 and null.** 0 means we know there was none. `null` means we don't know: the platform doesn't report it, or the days weren't read. Rates are null when what they divide by is 0. Never show null as 0.

**`not_synced`.** The days, for each account, that no finished sync has read. Today is usually among them until the day's first sync. A total over such days is what is known so far. A day not listed was read at least once, but may have been read before it was over: `data_updated_at` says how fresh the figures are. It is the oldest last sync among the accounts in the answer, and null if one of them never finished a sync.

**`revenue` and `store_revenue`.** `revenue` is what ad platforms claim their ads sold. `store_revenue` is what the store sold. They count the same orders, so never add them together.

**`reach` and `frequency`.** `reach` is how many people saw the ads, but often some are in it more than once. What AdFunnl stores is the platform's count for one campaign, or one ad, on one day. Anything larger is those counts added up, for one day too: someone reached by three campaigns, or on three days, counts three times. `frequency` is `impressions` divided by this `reach`, so it is then too low. It can also be too high: in a total that holds platforms that give no reach, their impressions count but the people they reached don't.

The exception is when AdFunnl also has the platform's own count of different people for exactly the days of the figure, which may be from an earlier sync. In reports that is a count for each account, used only when every account whose platform gives one has it. In lists it is one for each campaign, ad set or ad. Accounts that are turned off in AdFunnl never use it, in reports or lists: their daily counts are added up. Different accounts and platforms are still added up. Audience splits never use it, nor do lists by day over more than one day. An answer doesn't say which of the two you got.

**Several platforms together.** Rates divide the sums: `roas` is all `revenue` over all `spend`, including the spend of platforms that don't report revenue. A figure only some platforms report is the sum of those. Group by platform to keep them apart.

**Names** of campaigns, ads and products are as the business wrote them.
