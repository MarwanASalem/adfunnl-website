# AdFunnl voice guide

Governs every user-visible string on the site: headings, body, labels, meta
descriptions, alt text, button text, FAQ answers.

Section 3 is the important part. It comes from Hussein's own notes on what was
wrong with the copy, and it is written as before/after pairs on purpose,
because the failures it describes are ones that read as fine in isolation.

---

## 1. Hard rules

Duplicated from `CLAUDE.md` because this file is read on its own. If they ever
disagree, `CLAUDE.md` wins.

- No em dashes, no en dashes, anywhere.
- No banned filler (section 2).
- Fixed terminology: blended ROAS; "Meta, TikTok, Snapchat, Google, LinkedIn
  and X" in that order with no Oxford comma (LinkedIn and X are reporting only:
  ad control claims stop at "Meta, TikTok, Snapchat and Google"); personas are "Account Managers" and "Team Leads".
- The audience is **media buyers** and **performance marketers**, written in
  full every time. Dropping the "media" is wrong: the entire app is built for
  media buyers, and the short form reads as somebody making a purchase. The
  hook enforces this, which is why this line does not spell out the short form.
- The CTA is `Start free`, on every page. Nothing else. No demo button,
  because demos are not offered right now. The exceptions are the affiliate
  program page, whose button is `Apply to the program`, and the ads landing
  page (`/start`), whose button is `Get in touch`.
- No invented numbers, customers, testimonials or percentages.
- Capability claims come from `what-ships.md`, including its "Do not claim"
  list. The app repo is not connected to this one, so nothing warns you when
  the product changes underneath the copy.

## 2. Banned words and constructions

**The list lives in one place: the `BANNED` array in
`.claude/hooks/check-copy.mjs`.** Read it there, and add to it there. It is
deliberately not copied into this file, both to stop the two drifting apart and
because this file cannot contain the words it bans. The hook checks `docs/` too,
and it correctly blocked an earlier draft of this very section.

Why they are banned: they are the default vocabulary of generated marketing
copy. Any sentence that survives with the word removed did not need it, and a
sentence that collapses without it was never saying anything.

## 3. The eight rules that matter

### The slogan

**Connect. Analyze. Act.** That is the brand slogan (it was Connect. Visualize.
Share. until 2026-10-26). It is the one place the three-beat rhythm belongs, which is exactly why body copy must not imitate
it (see R2).

It lives in the footer, above the descriptive line, in `Layout.astro`. Use it
sparingly elsewhere and only where it is structurally true rather than
decorative. Repeating it on every page would spend it. It is deliberately not
in the data-flow diagram: the picture already is connect, visualize, share, and
labelling it as such would be saying the same thing twice (R1).

### R1. One heading per idea

Never stack a kicker and a headline that say the same thing. Pick the one that
carries the meaning and delete the other.

```
WAS:  eyebrow: "The pipeline"
      heading: "From every source to a client-ready report"
NOW:  heading: "From every source to a client-ready report"
RULE: The heading already says it is a pipeline. The eyebrow is the tell of
      generated copy: two labels for one thought, stacked for visual rhythm.
```

An eyebrow is only allowed when it carries information the heading does not,
such as a section's place in a sequence, or a persona label like
"AdFunnl For · Team Leads".

### R2. No three-beat staccato

The single strongest tell. Do not break a thought into three short witty
fragments.

```
WAS:  One currency. Every account. No more guesswork.
NOW:  Every currency, converted into yours
RULE: Three-part rhythm is reserved for the slogan. Everywhere else it reads
      as generated, and it dilutes the slogan by repetition.
```

Also applies inside sentences: "one currency, one template, one version
everyone reads" is the same tic with commas. Watch for lists of three that
exist for cadence rather than because there are three things.

### R3. Real screens, not drawings

Prefer screenshots of the actual app, client names removed, over illustrations
built from scratch. A drawn approximation of a dashboard is a claim about the
product. A screenshot is the product.

Status: open task. The site currently uses hand-built recreations. Replacing
them needs real screenshots from a workspace with demo or anonymised data.

Until then, the copy around them must not claim otherwise. The homepage
carried the heading "Not screenshots. The actual screens." directly above a
paragraph admitting they were recreations. Do not write a claim the picture
cannot back.

### R4. We replace reports, not spreadsheets

Agencies do not merely live in spreadsheets, so an argument built on
spreadsheets misses. What AdFunnl replaces is **the report**, and in practice
that means a PDF. Spreadsheets are one step in the flow, not the enemy.

```
WAS:  Not four exports and a spreadsheet somebody rebuilds every Monday.
NOW:  instead of a report that was already out of date when you sent it.
RULE: Name the real artefact. The reader's pain is the deliverable, not the
      tool they happened to build it in.
```

### R5. CTAs are plain

A button says what happens when you press it. Nothing witty, nothing
metaphorical.

```
WAS:  Put your book on one screen
      Set up one account with me
NOW:  Start free
RULE: A clever CTA makes the reader decode instead of click. The call to
      action is Start free, on every page (the affiliate program page,
      whose button is Apply to the program, is the one exception).
```

### R6. No coined vocabulary

Never invent an insider term and use it as though the reader already knows it.
"The book" appeared eight times on the Team Leads page without ever being
defined.

```
WAS:  Six ways the book goes quiet on you
      One currency across the book
NOW:  Every report is assembled by hand
      One currency, every account
RULE: If a word needs a glossary the reader does not have, it is not shorthand,
      it is noise.
```

Metaphors are welcome, and wanted, when they are brief and land instantly.
"Judging a race by watching each runner separately" is fine, because nobody has
to learn it. The test is whether the reader decodes it or just gets it.

### R7. No defensive captions

If a scenario needs a disclaimer under it, the scenario is the problem.

```
WAS:  An ordinary morning, not a case study. The timings are illustrative.
NOW:  (deleted, and the pseudo-precise timings were softened so no
      disclaimer is needed)
RULE: A caption defending the copy above it adds doubt and no context. Write
      something recognisably true instead, then it needs no defending. The
      honesty rule still stands for numbers: never invent a measured result.
```

### R8. Get the daily pain right

The real friction is not exporting CSVs. Nobody exports Meta Ads Manager four
times a morning. It is:

- Every platform in its own tab, with its own login, its own column names and
  its own attribution window.
- Different currencies, converted in someone's head, unchecked.
- Then assembling all of it into a deliverable by hand.

Write from that. Tab-switching and mental math are the recognisable pain.

### R9. Say the AI part out loud

The assistant is a real shipped capability and the copy keeps omitting it. It
is worth naming on any page about saving time. Verified facts only:

- An in-app assistant on every page, natural-language questions, streamed
  answers that show which data they used, per-workspace memory.
- Plus an MCP server, so Claude, ChatGPT or any MCP client can query the same
  unified data.

### R10. The ask is "start with one, then build the hub"

```
WAS:  Start with the account you're least sure about
NOW:  Start with one account
RULE: Do not open by inviting the reader to think about their worst account.
      The offer is: try one account, then expand into a hub holding every
      brand or client you run.
```

### R11. Lead with their pain, not our features

The standing complaint about this site: it is written about what AdFunnl has,
not about what the reader's week costs them. A feature grid never overcame an
objection.

```
WAS:  Six capability cards titled "Every platform on one line",
      "Current before you open it", "One template, every account"...
NOW:  The pain first, in the reader's own arithmetic, then the contrast.
RULE: Open a section with the cost the reader already feels. Mention the
      capability only as the thing that removes it, and only once.
```

Practical test for any persona page: could this section exist on a competitor's
site with the product name swapped? If yes, it is feature copy.

The same applies to section headlines on the homepage: open with the problem
the reader already has, and let the body bring the fix.

```
WAS:  See who your ads actually reach
NOW:  How long would it take you to see your breakdowns?
RULE: An outcome headline asks the reader to want something. A problem
      headline makes them recognise their own week first. The fix belongs in
      the body, after the pain has landed.
```

### R12. Us versus them, side by side

Wanted more, everywhere it fits. Two columns, the usual way against AdFunnl,
one row per job the reader actually does. The comparison does the arguing, so
the prose does not have to.

Keep the rows about jobs ("finding the winning creative"), not features
("creative gallery"). Never strawman the old way: it should read as a fair
description of what the reader does today, because they do it.

### R13. Name the objection, then answer it

Before drafting a persona page, write down what this person would say to talk
themselves out of signing up, and answer it in the copy. The current pages
answer none.

Worked example, Team Leads:

- "My media buyers already have their own reporting." Yes, and no two of them
  report the same way, which is the problem you are living with.
- "Setting this up will eat a week." One account properly, saved as a template,
  cloned. The thinking happens once.
- "The numbers will not match the ad platforms." Published methodology, data
  logs, sync times, and frozen snapshots of anything you sent.
- "My clients expect their own branded report." Their logo, their currency,
  live link or PDF.

Keep each persona's pains and objections in that page's frontmatter comments,
so a later edit does not flatten them back into feature copy.

### R14. Never put a number on the platforms

There is no count. The ad platforms are Meta, TikTok, Snapchat, Google,
LinkedIn and X today, and the connector list also carries Shopify, Salla, Zid,
Bosta, Google Analytics and Google Sheets, with Easy Orders coming. More get added, and a number in the copy freezes the product
at the moment it was written.

```
WAS:  Four platforms, four logins, four sets of column names
NOW:  A tab per platform, each with its own login and its own column names
RULE: Write "every ad platform", "all your ad platforms", "every source". The
      fixed enumeration still applies when you actually list them, in that
      order and without an Oxford comma. What is banned is the count, and any
      pain built on the count.
```

### Capability truth

**Read `what-ships.md` before writing any claim.** That file is the single
source, and it is not duplicated here on purpose: an earlier version of this
section already drifted and was claiming emailed report digests, which the app
does not have.

The one thing worth repeating, because it is the trap on every persona page:
there is no media-buyer dimension in the product. Grouping is Workspace, then
Client, then Ad Account, and every member sees every client. A team lead
wanting each person's own accounts on one screen is real pain and not a shipped
view. Write it as pain.

## 4. Page brief: required before drafting

No page copy gets drafted without these three answers. If they are missing,
ask for them.

1. **Who is this for**, specifically enough to exclude someone.
2. **The one promise.** One sentence. If there are two, it is two pages.
3. **The one action** you want taken, and which CTA carries it.

Then draft in this order: hero (h1 plus one supporting line plus CTA), section
headings only, then body under each. Get the headings approved before writing
body copy.

## 5. Open decisions

- **Spelling: British or American?** Currently mixed. "optimise" and
  "fortnight" sit alongside "normalized" and "anonymized". Needs a call.
- **Where the slogan goes.** "Connect. Analyze. Act." appears nowhere on
  the site yet. Hero, footer, or both is a design decision, not a copy one.
- **Screenshots** (R3): needs a source workspace with anonymised data.

## 6. Structural conventions

- One h1 per page. Sentence case for body headings, no title case.
- Every page needs a `description` on `<Layout>`, under 160 characters,
  readable as a sentence.
- Prose lives in `const` blocks in Astro frontmatter, so the whole page's copy
  is reviewable in one screen. Markup consumes those strings.
- Facts about what the app actually does live in
  `../../AdFunnl/adfunnl-landing-copy.md` and the app repo's docs. Use them as
  a source of capability truth, not as a model for voice: that file is written
  in exactly the register this guide rejects.

## 7. Arabic

Every English page has an Arabic twin under `src/pages/ar/`, at the same path
with `/ar` in front. Every rule above applies to the Arabic copy as well: no
dashes, no filler, no invented numbers, capability claims from `what-ships.md`,
one heading per idea, no three-beat rhythm outside the slogan.

**Register.** Modern Standard Arabic, direct and plain, addressed to "you"
(أنت). The readers are in Egypt and the Gulf, so nothing dialect-specific.
Arabic has its own filler that does the job the banned English list does:
بسلاسة، بكل سهولة، أطلق العنان، نقلة نوعية، ثوري. Keep it out for the same
reason.

**Terminology: Hussein's rule.** Media-buying and technical terms stay in
English, written in Latin script. Everything else is Arabic. It should not be
overdone: a page that reads as half English is wrong.

| Stays in English | Examples in context |
|---|---|
| Metrics and acronyms | ROAS, blended ROAS, CTR, Outbound CTR, CPA, CAC, KPI |
| Platform and tool names | Meta, TikTok, Snapchat, Google Ads, Shopify, Ads Manager |
| Media-buying jargon | Creative / Creatives, breakdowns, attribution window, retargeting, prospecting, UGC, Scale |
| Product and feature names | Best Creatives Calculator, Hook & Hold, Ad Fatigue, MCP, AI |
| Personas (fixed terms) | Account Managers, Team Leads, Media Buyers |
| Plan names | Free, Solo, Growth, Agency |

| In Arabic | Word |
|---|---|
| dashboard | لوحة / لوحة المعلومات (the app's own word) |
| campaign, ad set, ad account | حملة، مجموعة إعلانية، حساب إعلاني |
| spend, revenue, purchases, conversions | الإنفاق، الإيرادات، المشتريات، التحويلات |
| template, workspace, snapshot | قالب، مساحة العمل، لقطة ثابتة |
| live link, view-only | رابط مباشر، للعرض فقط |
| reporting currency | عملة التقارير |
| Salla, Zid, Bosta | سلة، زد، بوسطة (as the app writes them) |

Notes that come up every time:

- The app's own `ar.ts` translates ROAS. The site deliberately does not.
- Platforms in a list: "Meta وTikTok وSnapchat وGoogle وLinkedIn وX", same order, the و
  joined to the next name. Still no count (R14).
- CTA: `ابدأ مجانًا` (Start free). Nothing else.
- Slogan: `اربط. حلّل. تحرّك.` (حلّل and تحرّك are my picks for Analyze and Act;
  change them here and in `Layout.astro` if Hussein prefers other words)
- The Arabic article before an English term is fine where Arabic grammar wants
  it (الـ Creatives), but do not put it on every occurrence.
- On the Arabic pages the two words of each persona name are joined with a
  no-break space, so a name such as Team Leads or Media Buyers never splits
  across two lines. Keep it when editing those strings.
- A number carrying a symbol that is not a digit (5.2×, +18%) can jump to the
  wrong side inside Arabic text. Wrap it in `<bdi dir="ltr">`. In prose, write
  the multiplier as a Latin x (5.00x), which does not move.

**Type.** Fonts do not change for Arabic. Archivo leads the stack and draws
Latin and every digit; Zain draws Arabic script by per-character fallback,
exactly as in the app. Do not switch the Arabic face to Cairo or add a
locale-driven font swap. `global.css` resets tracking and italics under
`dir="rtl"`, because both break joined script.

**Layout.** Use logical classes (`ms-`, `pe-`, `start-`, `text-end`) in shared
components so the same markup serves both directions. Charts and pipelines
that run through time go right to left in Arabic, as the app's charts do.
