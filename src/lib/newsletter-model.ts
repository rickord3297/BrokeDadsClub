/** Shared newsletter issue shapes safe for client components. */

import { merchantDisclosures, merchantName, type ApprovedMerchant } from "@/lib/affiliate";

export const DEAL_SECTIONS = ["seasonal", "always", "house"] as const;
export type DealSection = (typeof DEAL_SECTIONS)[number];

export interface DealItem {
  title: string;
  /** Enabled merchant id from AFFILIATE_CONFIG. */
  merchant: ApprovedMerchant;
  /** Display-ready price target, e.g. "$24.99", "Under $25", "$0.90/bar". */
  targetPrice: string;
  note: string;
  /** Tracked link from buildAffiliateUrl(), resolved at load time. */
  url: string;
  /** Optional Amazon ASIN when the deal points at a specific product. */
  asin?: string;
  /** Current buy-box price when known, e.g. "$18.99". */
  price?: string;
  /** List / was price when known, e.g. "$29.99". */
  wasPrice?: string;
  /** Percent off vs wasPrice when known. */
  discountPercent?: number;
  /** seasonal | always | house. Defaults to always. */
  section?: DealSection;
  /** Short money line: "Pays for itself after 2 gas-station runs." */
  math?: string;
  /** Why this exact SKU, not a search page. */
  whyThis?: string;
  /** ISO date this pick was last manually checked. */
  lastChecked?: string;
  /** Optional section eyebrow override, e.g. "This week: Thanksgiving". */
  sectionLabel?: string;
}

export const WHAT_YOU_MISSED_TYPES = ["guide", "printable", "shop"] as const;
export type WhatYouMissedType = (typeof WHAT_YOU_MISSED_TYPES)[number];

export interface WhatYouMissedItem {
  title: string;
  /** Site path ("/guides/...", "/resources/...", "/shop/...") or absolute URL. */
  href: string;
  type: WhatYouMissedType;
  description: string;
}

/** Optional frontmatter pick. Issues without one rotate through the shop lineup. */
export interface ShopPickRef {
  slug: string;
  note: string;
}

/** A shop pick resolved against the live catalog, ready to render. */
export interface ShopPickDisplay {
  name: string;
  /** Site path, e.g. "/shop/dad-of-all-trades-tee". */
  href: string;
  price: string;
  note: string;
}

export interface NewsletterIssue {
  slug: string;
  issueNumber: number;
  title: string;
  /** ISO date (YYYY-MM-DD) of the Sunday send. Future dates stay hidden until that day. */
  publishedAt: string;
  readTime: string;
  excerpt: string;
  /** Short bullets for the archive cards. */
  takeaways: string[];
  /** Primary guide spotlighted this week. Empty when the issue has no spotlight. */
  featuredGuideSlug: string;
  /** 1-2 sentence breakdown shown with the spotlight. */
  featuredGuideNote: string;
  whatYouMissed: WhatYouMissedItem[];
  deals: DealItem[];
  shopPick: ShopPickRef | null;
  /** Optional question at the end of the note. Readers reply to the email. */
  replyQuestion: string;
  /** Markdown body: the Sunday Note. */
  content: string;
}

export type NewsletterIssueListItem = Pick<
  NewsletterIssue,
  "slug" | "issueNumber" | "title" | "publishedAt" | "readTime" | "excerpt" | "takeaways"
> & {
  dealCount: number;
};

export function toNewsletterListItem(issue: NewsletterIssue): NewsletterIssueListItem {
  const { slug, issueNumber, title, publishedAt, readTime, excerpt, takeaways, deals } = issue;
  return { slug, issueNumber, title, publishedAt, readTime, excerpt, takeaways, dealCount: deals.length };
}

export function dealMerchantLabel(deal: Pick<DealItem, "merchant">): string {
  return merchantName(deal.merchant);
}

/** Required affiliate disclosures for the merchants in a deal list. */
export function dealDisclosures(deals: Pick<DealItem, "merchant">[]): string[] {
  return merchantDisclosures(
    deals.map((deal) => deal.merchant).filter((merchant) => merchant !== "house"),
  ).filter(Boolean);
}

/** Bare numbers like "24.99" get a dollar sign; anything else is shown as written. */
export function formatTargetPrice(price: string): string {
  const trimmed = price.trim();
  return /^\d+(\.\d{1,2})?$/.test(trimmed) ? `$${trimmed}` : trimmed;
}

/** True when the deal has a real markdown we can show (was → now, or % off). */
export function dealHasDiscount(deal: Pick<DealItem, "wasPrice" | "price" | "discountPercent">): boolean {
  if (typeof deal.discountPercent === "number" && deal.discountPercent > 0) return true;
  return Boolean(deal.wasPrice?.trim() && deal.price?.trim());
}

export function formatDealDiscountLabel(
  deal: Pick<DealItem, "wasPrice" | "price" | "discountPercent">,
): string | null {
  if (!dealHasDiscount(deal)) return null;
  const parts: string[] = [];
  if (deal.wasPrice?.trim() && deal.price?.trim()) {
    parts.push(`${formatTargetPrice(deal.wasPrice)} → ${formatTargetPrice(deal.price)}`);
  } else if (deal.price?.trim()) {
    parts.push(formatTargetPrice(deal.price));
  }
  if (typeof deal.discountPercent === "number" && deal.discountPercent > 0) {
    parts.push(`${Math.round(deal.discountPercent)}% off`);
  }
  return parts.join(" · ") || null;
}

/** Issue dates are calendar days, so format in UTC to avoid slipping to Saturday in US timezones. */
export function formatIssueDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00.000Z`));
}

export function formatIssueNumber(issueNumber: number): string {
  return `Issue #${String(issueNumber).padStart(2, "0")}`;
}
