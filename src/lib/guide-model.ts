/** Shared guide shapes and helpers safe for client components. */

export type GuideStatus = "draft" | "scheduled" | "published";

export type GuideFaq = {
  question: string;
  answer: string;
};

export type GuideProductCtaConfig = {
  slug: string;
  headline: string;
  description: string;
  badge?: string;
};

export type Guide = {
  slug: string;
  title: string;
  /** Optional line under the H1, e.g. the original riddle headline. */
  subtitle?: string;
  seoTitle: string;
  /** When true, meta/OG/Twitter title omit the "| Broke Dads Club" suffix. */
  omitBrandInTitle?: boolean;
  excerpt: string;
  description: string;
  category: string;
  readTime: string;
  publishedAt: string;
  /** ISO date when the guide was last substantively revised. Falls back to publishedAt. */
  updatedAt: string;
  status: GuideStatus;
  keywords: string[];
  takeaways: string[];
  /** Immediate 5-minute win shown under the intro. */
  action: string;
  faq: GuideFaq[];
  related: string[];
  shop: string[];
  /** Opt-in mid-article product card. Product data comes from the live shop catalog. */
  productCta?: GuideProductCtaConfig;
  /** Optional next guide for post-signup / end-of-article CTAs. */
  nextGuide?: string;
  /** Editor-only: calendar year for dollar figures. Not shown on the public page. */
  priceYear?: number;
  /** Editor-only: ISO date to recheck priced figures. Not shown on the public page. */
  priceRefreshBy?: string;
  content: string;
};

/** Card / explorer payload derived from a Guide. */
export type GuideListItem = Pick<
  Guide,
  | "slug"
  | "title"
  | "excerpt"
  | "category"
  | "readTime"
  | "publishedAt"
  | "updatedAt"
  | "takeaways"
  | "keywords"
> & {
  /** Search-facing line under a clever H1 when it differs from the title. */
  cardSubtitle?: string | null;
  resourceTieIn?: {
    href: string;
    label: string;
  } | null;
};

/** Strip brand suffix and return a card subtitle when SEO title ≠ display title. */
export function guideCardSubtitle(title: string, seoTitle: string): string | null {
  const plain = seoTitle
    .replace(/\s*\|\s*Broke Dads Club\s*$/i, "")
    .trim();
  if (!plain) return null;
  const norm = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  if (norm(plain) === norm(title)) return null;
  // Avoid near-duplicates like title embedded in a slightly longer SEO string.
  if (norm(plain).includes(norm(title)) && plain.length < title.length + 12) {
    return null;
  }
  return plain;
}

/** ~200 wpm; floor at 3 so short hubs do not look like stubs. */
export function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(3, Math.round(words / 200));
  return `${minutes} min`;
}

/** Never report an "updated" day earlier than published (schema + byline). */
export function effectiveUpdatedAt(publishedAt: string, updatedAt?: string | null): string {
  const published = publishedAt.trim().slice(0, 10);
  const updated = (updatedAt ?? "").trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(published)) return publishedAt;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) return published;
  return updated >= published ? updated : published;
}

export function toGuideListItem(
  guide: Guide,
  resourceTieIn?: GuideListItem["resourceTieIn"],
): GuideListItem {
  return {
    slug: guide.slug,
    title: guide.title,
    excerpt: guide.excerpt,
    category: guide.category,
    readTime: guide.readTime,
    publishedAt: guide.publishedAt,
    updatedAt: guide.updatedAt,
    takeaways: guide.takeaways.slice(0, 2),
    keywords: guide.keywords,
    cardSubtitle: guideCardSubtitle(guide.title, guide.seoTitle),
    resourceTieIn: resourceTieIn ?? null,
  };
}

export type GuideHeading = {
  id: string;
  text: string;
};

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/** H2 jump targets for longer guides. */
export function extractGuideHeadings(content: string): GuideHeading[] {
  const headings: GuideHeading[] = [];
  const used = new Set<string>();
  for (const match of content.matchAll(/^## (.+)$/gm)) {
    const text = match[1].trim();
    if (!text) continue;
    let id = slugifyHeading(text) || "section";
    if (used.has(id)) {
      let n = 2;
      while (used.has(`${id}-${n}`)) n += 1;
      id = `${id}-${n}`;
    }
    used.add(id);
    headings.push({ id, text });
  }
  return headings;
}

export function parseReadMinutes(readTime: string): number {
  const match = readTime.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

/** Split intro (before first H2) from the rest of the body. */
export function splitGuideIntro(content: string): [string, string] {
  const match = content.match(/^## /m);
  if (!match || match.index == null) return [content.trim(), ""];
  return [
    content.slice(0, match.index).trimEnd(),
    content.slice(match.index).trimStart(),
  ];
}
