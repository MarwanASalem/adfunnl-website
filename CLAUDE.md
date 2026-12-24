# AdFunnl Website

Astro + Tailwind marketing site for AdFunnl. Dev server: use the `adfunnl-dev`
launch config, not `npx` (the `&` in the repo path breaks npx).

## Copy rules (hard)

These are not preferences. A copy change that breaks one of these is wrong.

1. **No em dashes or en dashes.** Not in page copy, not in code comments, not in
   commit messages. Use a comma, a colon, or two sentences. A middot (`·`) is
   fine in UI labels. The `──` box-drawing dividers in frontmatter comments are
   fine.
2. **No LLM filler.** The banned list is the `BANNED` array in
   `.claude/hooks/check-copy.mjs`, which is also what enforces it. Read it
   there. `docs/voice.md` section 2 explains why.
3. **Terminology is fixed.** "blended ROAS" (never "combined" or "total" ROAS).
   Platforms are written "Meta, TikTok, Snapchat, Google, LinkedIn and X", in
   that order, no Oxford comma. LinkedIn and X are reporting only, so claims
   about changing ads stop at "Meta, TikTok, Snapchat and Google". Personas are "Account Managers" and "Team Leads", exactly.
   Never coin an insider term the reader has not been given: no "the book".
   The audience is **media buyers** and **performance marketers**, always
   written in full. Never drop the "media": on its own the short form reads as
   somebody making a purchase. The hook enforces this.
4. **CTAs are fixed and plain.** The one call to action is `Start free` (in Arabic `ابدأ مجانًا`),
   both to `${APP_URL}/signup`. No witty or metaphorical button text. There is
   no demo button: demos are not offered right now, and the app has no `/demo`
   page. Do not add one back until that changes. The one exception is the
   affiliate program page (`/affiliates` and its twin): its button is
   `Apply to the program` (`قدّم على البرنامج`), to `${APP_URL}/affiliate/join`.
   The second is the ads landing page (`/start` and its twin, not in the
   menu, noindex): its button is `Get in touch` (`تواصل معنا`), which sends
   the form to the app's Leads (`POST /api/v1/public/leads`).
5. **Never claim a capability without checking `docs/what-ships.md`.** That file
   is the list of what the site may claim, and it has a "Do not claim" section
   for things that sound true and are not. This repo and the app repo are not
   connected, so nothing tells you when the app changes. If a capability is not
   in that file, verify it in the app repo at `../AdFunnl` and add it with the
   date, or leave it off the site.
6. **Never claim a measured result.** No invented case studies, customer names,
   testimonials or percentages. Demo numbers must be anonymised. Do not write a
   scenario so specific it needs a disclaimer underneath, and do not add the
   disclaimer instead of fixing the scenario.
6. **One heading per idea.** No eyebrow plus headline saying the same thing, and
   no three-beat staccato ("One currency. Every account. No more guesswork.").
   The three-beat belongs to the slogan, `Connect. Analyze. Act.`, and
   nowhere else.

A hook checks rules 1 and 2 on every write to `src/`. If it blocks you, fix the
copy, do not work around the hook.

## Before writing or revising any page copy

Read `docs/voice.md` first. It is the voice guide, and it governs every
user-visible string. Do not draft page copy without it, and do not write markup
for a new page until the copy block has been reviewed.

## Before designing or restyling any section

Read `docs/design.md` first. It is the visual style guide: frosted lavender
glass illustrations, card styling, a mini app animation in every card, compact
sections and carousels on phones. The reference is the "6 ways AdFunnl helps
you" section, `src/components/UseCases.astro`.

## Page structure convention

Page data and prose live in `const` blocks in the Astro frontmatter, so a whole
page's copy can be read and revised in one screen without touching markup. Keep
new pages to that pattern: strings at the top, markup consumes them.

## Arabic site

Every page has an Arabic twin under `src/pages/ar/` at the same path (`/pricing`
and `/ar/pricing`). **A change to one page's copy, claims or markup belongs in
its twin in the same change.** A new English page is not finished until its
Arabic twin exists. The sitemap is generated from the pages on disk
(`src/pages/sitemap.xml.ts`), so it lists both without an edit.

## Search metadata

- `<Layout>` writes the canonical link, share tags and JSON-LD for every page.
  A page's `seoTitle` is the `<title>` and share title only, and is never
  shown on the page. It follows the copy rules like any other string.
- `public/llms.txt` and `public/pricing.md` are hand-written summaries for AI
  assistants. A change to plans, prices or the page list belongs in them too,
  and their claims come from `docs/what-ships.md` like everything else.

- `<Layout locale="ar">` sets `dir="rtl"`, localizes the nav and footer, and
  wires the EN / ع switch and hreflang. `DataFlow` and `AnalysisStages` take
  `locale="ar"` too.
- Fonts stay the app's: Archivo, with Zain reached for Arabic script. Never
  Cairo, never a locale-driven font swap.
- Media-buying and technical terms stay in English, lightly. The glossary is
  section 7 of `docs/voice.md`. Read it before writing any Arabic.

## Developer docs (`/developers`)

English only: the one part of the site without an Arabic twin (`<Layout englishOnly>`).
Everything in `src/content/developers/` and `public/developers/openapi.yaml` is
written by the app repository. Change the text there (`api/openapi/`), then run
`bin/rails "public_api:docs[<this folder>]"` in its `api/` and commit the result
here. Only the pages in `src/pages/developers/` are edited in this repository.
