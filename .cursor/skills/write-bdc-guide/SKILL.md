---
name: write-bdc-guide
description: >-
  Drafts Broke Dads Club guides from content/ideas.md into content/guides/*.md.
  Use when the user drops ideas, asks to draft new ideas, write a guide, schedule
  a post, scan trends, run the every-3-day publish cadence, or turn backlog rows
  into articles.
---

# Write a BDC guide

## Daily relevance scan

When the user says **Scan trends**, **daily scan**, or a scheduled agent runs this skill:

1. Search the open web for what parents and dads are talking about *today* (news, Google Trends, Reddit r/daddit and r/parenting, back-to-school / sports / money headlines). Prefer topics a stretched dad would actually search or argue about at pickup.
2. Read `content/ideas.md` and live/scheduled guides. Skip duplicates and near-duplicates.
3. Keep only BDC-shaped angles: money, time, kids, work, gear, dignity. Drop celebrity gossip, culture-war bait, and “10 side hustles.”
4. Append 1-3 new rows to the ideas table with Status `idea`, a specific title, and Notes like `trend YYYY-MM-DD: <source/hook>`. Do not invent a Go live date yet.
5. Log the pass in `content/trends.md` (date, what you scanned, what you kept, what you skipped). Even a zero-keep day gets a row so we can see the cadence.
6. Stop there unless the user (or the automation prompt) also says to draft. Never set `published` from a trend scan. Never stuff product callouts into a trend piece.

A daily scan is for relevance, not volume. One honest dad-angle idea beats five generic parenting listicles.

## Every 3 days publish pass

**Paused until 2027-01-18.** Ricky is upgrading existing guides into yearly hubs instead of publishing new micro-posts. Until that date, a scheduled **Publish guide** run only does step 2 (catch up overdue scheduled guides), then stops: no new drafts, no new scheduled guides, no PR if nothing changed. Seasonal topics go into the yearly hub for that season, never a new standalone post.

When the user says **publish cadence**, **every 3 days**, or a scheduled **Publish guide** automation runs:

1. Start from latest `origin/main`. Branch `cursor/publish-<slug>-XXXX`.
2. Catch up overdue `status: scheduled` guides (`publishedAt <= today`): set `status: published`. Update `content/ideas.md` and `content/DRAFTS.md`.
3. If the newest **live** `publishedAt` is **3+ days ago** (or nothing is live for today):
   - Prefer the soonest future scheduled guide: set `publishedAt` to today and `status: published`.
   - Else draft the oldest `idea` row (full draft steps below) with `publishedAt: today` and `status: published`.
   - Else do a short trend keep of **one** idea, draft it, publish today.
4. Leave at least **two future** scheduled guides on an every-3-day rhythm (`today+3`, `today+6`, …). Draft if the pipeline is thin.
5. Add new slugs to `src/lib/guide-catalog.ts` Keep Going hooks.
6. Commit, push, and open/update a PR whose title **starts with** `Publish guide:` (required for `.github/workflows/auto-publish-guides.yml` to auto-merge).

Do not use this pass for idea-only trend dumps. Never stack five go-lives on one day unless catching up a broken pipeline.

## Default workflow

When the user drops ideas into `content/ideas.md` or says **Draft new ideas**:

1. Read `content/ideas.md`.
2. For **every** row with Status `idea`, create a draft guide (below).
3. Set those rows to Status `draft` and put the filename in Notes.
4. Refresh `content/DRAFTS.md` so it lists all guides with `status: draft`.

## Draft steps (each idea)

1. Read one existing live guide for voice (prefer `the-47-dollar-grocery-week.md`).
2. Write `content/guides/<slug>.md`:

```yaml
---
title: ...
slug: kebab-case-slug
seoTitle: "Search-friendly title under ~60 chars | Broke Dads Club"
description: "Meta description, 150-160 chars exactly. Promise the outcome."
excerpt: One or two sentences (card/teaser copy).
category: Money | Time | Kids | Work | Gear
readTime: N min
publishedAt: "YYYY-MM-DD"
updatedAt: "YYYY-MM-DD"
status: draft
keywords:
  - search phrase people would type
  - another related phrase
related:
  - other-live-slug
  - another-live-slug
takeaways:
  - One skim bullet a dad can use this week
  - Second skim bullet (optional)
action: One concrete 5-minute move for today
shop:
  - club-pup-tee
  - broke-mug
faq:
  - question: Natural-language question people ask Google?
    answer: >-
      Short plain answer for FAQ schema (1-2 sentences). Quote dialogue inside the block, not as a half-quoted YAML string.
---
```

3. Use the row’s **Go live** date for `publishedAt` when present; otherwise schedule about **every 3 days** from the latest live/scheduled `publishedAt` and note it in the table.
4. Include 3-6 `keywords` people would actually search (cheap X, how to Y for dads, budget Z).
5. Add `seoTitle`, `description`, 2-3 `faq` items, `related` (live slugs only, never self), 1-2 `takeaways` for cards, an `action` line for the "Do this today (5 minutes)" box (falls back to the first takeaway), and optional `shop` product slugs. FAQ answers with quotes or colons must use a `>-` block. A half-quoted line (`answer: "We're..." then more sentence`) breaks the production build.
6. Body: short intro → practical sections → calm close. ~600-900 words. Follow **Impact** (below) for scripts and punchlines. Add 1-2 internal links to other `/guides/...` where natural.
7. Always use `status: draft` unless the user asks to schedule or publish now.
8. Do not commit or push unless asked.

## Voice

- Audience: stretched dads. Dignity over shame.
- Tagline energy: *Broke doesn't mean broken.*
- Dry, practical, specific. No hustle-bro, no 4 a.m. grind, no “just budget better.”
- Soft shop links only if the user asks. Do not insert product callouts into guides.
- **Never use em dashes or en dashes.** They read as fake/AI. Prefer a period, comma, colon, parentheses, or a plain hyphen in ranges (`15-45`, `$150-$200`). For labeled lists write `**Label:** rest` (colon), not a long dash.

## Factual pricing (required)

Whenever a guide quotes grocery, gear, or household prices, verify current real-world prices before writing. Do not guess or reuse stale numbers from memory.

- Check real listings across major retailers readers actually use: **Walmart, Target, Amazon, Whole Foods** (and Aldi/Costco when relevant).
- Name the store, pack size, and tier when it changes the math (for example: Great Value frozen bone-in thighs vs boneless skinless, 73/27 vs 85/15 ground beef, regular vs cage-free eggs).
- When prices vary by tier or region, give the verified low-end baseline and the upgraded/leaner option or a tight real range rather than one invented number.
- Note that prices move by zip code and week; keep the math honest and reproducible.

## Impact (skim weight + scripts)

Articles render markdown blockquotes (`>`) as styled callout boxes on the site. Use them on purpose.

### Punchlines get their own box

Lines that explain **why it matters** ("Kids notice who watches," "Friendly is not the same as included") must not hide inside bullet lists or numbered steps. A tired dad skimming H2s and callouts will miss them.

- Put each punchline on its own blockquote with a `Remember:`, `Truth:`, or `Note:` prefix.
- One idea per box. No stacking two truths in one quote.
- Place the box **right after** the section it lands, not only in `## The point`.

```markdown
> Remember: Kids notice who watches.
```

That renders as a rust-accent pull quote (serif, standalone). Plain body text and list items do not.

### Scripts stay short and unpolished

The best lines are ones a tired dad can mutter without feeling like he rehearsed. Casual beats clever.

- **Use blockquotes, not bullet lists**, for anything he might say out loud.
- Keep each script under ~15 words when you can. One line, one box.
- Write how people actually talk: contractions, half-sentences, "hey" not "hello."
- Avoid stage directions, multiple clauses, or therapist voice.
- Label with a plain prefix when helpful: `> To your kid: "..."` or `> Say: "..."`

**Good:**

```markdown
> "Good to see you. We gotta run."

> To your kid: "I'm here to watch you. Tell me one thing to look for."
```

**Avoid:**

```markdown
- **The exit line:** "It was wonderful to see you; we must depart promptly."
```

Or burying the script three bullets deep with the punchline as an afterthought in body text.

### Checklist before `status: draft`

- [ ] At least one `Remember:` / `Truth:` pull quote for the article's emotional center
- [ ] Every speakable script is a blockquote, not a list item
- [ ] No script sounds like marketing copy or a TED talk
- [ ] Punchlines are not duplicated only in FAQ or `## The point` (those are supplements, not substitutes)
