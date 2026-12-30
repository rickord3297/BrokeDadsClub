---
name: write-bdc-newsletter
description: >-
  Writes Broke Dads Club Sunday Dispatch issues in content/newsletter/*.md and
  runs the weekly newsletter cadence. Use when the user asks for a newsletter
  issue, the Sunday Dispatch, "next issue", or a scheduled "Publish newsletter"
  automation runs.
---

# Write the Sunday Dispatch

Each issue is one markdown file: `content/newsletter/NNN-<slug>.md`. Frontmatter holds the issue data, the body is the Sunday Note. The site archive (`/newsletter`), the issue page, and the Sunday email are all built from the file.

## How it goes out

- The Dispatch is website-only for now. An issue appears on `/newsletter` on its `publishedAt` date (pages refresh hourly, no deploy needed).
- Email sending is built but switched off until an email provider is configured (`/api/cron/weekly-recap` returns 503 without SES keys). When it is on, it sends the issue dated that Sunday at 9 a.m. Central.
- So the issue must be **on `main` before Saturday evening**, dated that Sunday.

## Weekly pass (Thursdays)

When the user says **newsletter cadence**, **next issue**, or the **Publish newsletter** automation runs:

1. Start from latest `origin/main`. Branch `cursor/newsletter-<slug>-XXXX`.
2. Find the coming Sunday (if today is Sunday, use next Sunday).
3. If an issue is already dated that Sunday, stop. Do not open a PR.
4. Read the last two issues (do not repeat their topics or deals), then the guides and printables that will be **live by that Sunday**: `content/guides/*.md` and `content/printables/*.md` with `status: published`, or `scheduled` with `publishedAt <= Sunday`.
5. Pick the lead:
   - Prefer a guide that went live or was meaningfully updated in the last 7 days, or one that fits the season (the next two weeks of a dad's calendar: school breaks, holidays, sports seasons, bills).
   - The Sunday Note gives one tactic from it, with the guide's real numbers. Never invent a statistic or a reader quote.
6. Write the file (format below). `issueNumber` = highest existing + 1, file prefix zero-padded to 3.
7. Run `npm run build`. Bad merchants or deal links fail the build.
8. Commit only the new `content/newsletter/*` file. Push and open a PR whose title **starts with** `Publish newsletter:`. The GitHub Action auto-merges it once checks pass. Do not ask the user to merge.

One issue per Sunday. Never date an issue on a day that is not a Sunday.

## File format

```yaml
---
slug: kebab-case-slug                 # matches the file name after the number
issueNumber: 4
title: Plain headline that says the thing   # "New Year's Eve drive? Leave before 1 p.m." Not "Leave before 1"
publishedAt: "YYYY-MM-DD"             # a Sunday, quoted
readTime: 4 min
excerpt: >-
  One or two sentences. Shows on the archive card and as the email preview text.
takeaways:                             # exactly 3, quoted, one sentence each
  - "Concrete thing to do or number to know."
featuredGuideSlug: live-guide-slug     # usually the lead
featuredGuideNote: >-
  1-2 sentences on why this guide, this week.
whatYouMissed: []                      # leave empty; the featured guide is the one link
deals:                                 # exactly 1, tied to the lead tactic
  - title: Plain product name
    merchant: Amazon                   # must be an approved merchant (src/lib/affiliate.ts)
    asin: B00PKNO7LK                   # required for Amazon; a search URL is not a pick
    url: B00PKNO7LK
    targetPrice: Under $30             # our number. Never quote an Amazon price or a "was" price.
    note: What makes it worth it, or what to skip. One or two sentences.
replyQuestion: One question a dad can answer in a sentence.
---

Body: the Sunday Note.
```

### Sunday Note body

- About 150-250 words. 3 to 5 short paragraphs. A tight note is fine if the dad is actually in it.
- Open with the problem in a concrete moment, written for the Sunday 9 a.m. Central send. Do not describe Sunday evening as already happening.
- Put the Chicago-area dad of two with a desk job in the note. One real detail from that week, not a traffic bulletin.
- Do not repeat the previous issue's tactic, forecast, or dollar figure.
- One tactic, **bolded** once or twice. Link the guide or printable inline with a relative link.
- End with one thing to do this week, then `See you next Sunday.` on its own line. The reply question lives in frontmatter, not in the body.
- Only paragraphs, bold, links, bullet lists, and `>` quotes. No tables or images (the email renderer does not support them).

### Deals

- One item that serves the lead tactic. A product you picked, linked by ASIN.
- Target price only. Amazon's Associates rules do not allow a hand-checked Amazon price or a "was $X on [date]" line. "Under $X" is the safe form.
- Do not use a search URL.

### Shop pick

- Leave the shop out unless Ricky asks for a product that week. No automatic rotation.

## Voice

Same as `.cursor/skills/write-bdc-guide/SKILL.md`:

- Dignity over shame. Dry, practical, specific. No hustle-bro, no "hey fam".
- **Never use em dashes or en dashes.** Use "to" or a hyphen for ranges.
- Real numbers from the guides. Do not make up readers, quotes, or stats.

## Checklist before opening the PR

- [ ] `publishedAt` is a Sunday and no other issue uses it
- [ ] `issueNumber` is the next number; file name prefix matches
- [ ] Every `whatYouMissed` href and `featuredGuideSlug` is live by `publishedAt`
- [ ] Lead topic differs from the last two issues, and the deal is one ASIN with a target price only
- [ ] Title says what the reader gets, and the note is timed for Sunday morning
- [ ] Keep the slug unchanged if you retitle an issue that already has links
- [ ] No em or en dashes anywhere in the file
- [ ] `npm run build` passes
