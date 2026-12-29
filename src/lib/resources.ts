import { site } from "@/lib/site";

export type ResourceTag =
  | "5-Min Prep"
  | "Single-Page"
  | "Seasonal"
  | "Ink-Friendly"
  | "Fillable";

export type Resource = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  excerpt: string;
  intro: string;
  printLabel: string;
  guideSlug: string;
  guideLabel: string;
  keywords: string[];
  tags: ResourceTag[];
  companionGuideSlugs: string[];
  /** YYYY-MM-DD the printable went live. Newest sort first on /resources. */
  publishedAt: string;
  /** Labels for the generic thumbnail when there is no hand-drawn preview. */
  previewItems?: string[];
};

export const resources: Resource[] = [
  {
    slug: "grocery-week-checklist",
    publishedAt: "2026-08-12",
    title: "The $47 grocery-week checklist",
    seoTitle: "Free $47 Family Dinner Grocery Checklist (Printable)",
    description:
      "Printable grocery checklist for seven family dinners for about $47 at Walmart: the big items cover two meals, with category targets and a swap box.",
    excerpt:
      "Seven dinners for 3-4 people, $42.58 at Walmart. One bag of chicken is Monday and Tuesday. The big items cover two nights.",
    intro:
      "Print this before you walk into the store, or type your numbers on your phone first. The big items are paired with the two nights they cover. The swap box handles a price spike without a second trip.",
    printLabel: "Print checklist",
    guideSlug: "the-47-dollar-grocery-week",
    guideLabel: "the $47 grocery week",
    keywords: [
      "family grocery budget checklist",
      "$50 a week grocery list",
      "cheap grocery list for family of 4",
      "printable grocery budget worksheet",
    ],
    tags: ["5-Min Prep", "Single-Page", "Ink-Friendly", "Fillable"],
    companionGuideSlugs: ["the-dad-tax", "gas-station-dinner", "dad-math"],
  },
  {
    slug: "boring-bedtime-night-card",
    publishedAt: "2026-09-17",
    previewItems: ["Bathroom", "Pajamas", "Teeth", "One book", "Lights down, goodbye, leave"],
    title: "Boring bedtime night card",
    seoTitle: "Free Kids Bedtime Routine Checklist (Printable)",
    description:
      "Free printable kids bedtime routine checklist for tired dads: same order every night, one goodbye line, walk-back script, and a night-two plan so bedtime stops being a negotiation.",
    excerpt:
      "Same five steps. Same goodbye line. Walk them back without a second book. Tape it to the door.",
    intro:
      "Fill the order and the goodbye line before 8:40 p.m. Post it where you stand when they come out. The card is the plan so you do not invent policy in a dark hallway.",
    printLabel: "Print night card",
    guideSlug: "the-kid-who-wont-sleep",
    guideLabel: "the kid who won't sleep",
    keywords: [
      "kids bedtime routine checklist printable",
      "bedtime checklist for toddlers",
      "how to get kids to sleep checklist",
      "printable bedtime routine for parents",
    ],
    tags: ["5-Min Prep", "Single-Page", "Ink-Friendly", "Fillable"],
    companionGuideSlugs: [
      "the-after-school-collapse-is-not-a-bad-kid",
      "explaining-we-cant-go",
      "cheap-date-night",
    ],
  },
  {
    slug: "school-supply-triage",
    publishedAt: "2026-08-14",
    title: "School supply triage sheet",
    seoTitle: "Free School Supply List Budget Triage Sheet (Printable)",
    description:
      "Free printable school supply list triage: already-own inventory, must / reuse / skip columns, and a budget cap field so August does not wreck grocery money.",
    excerpt:
      "Three columns for the school list. Must, reuse, skip. Write the number before you enter the store.",
    intro:
      "Fill the Already Own box first. Then sort the teacher list into Must, Reuse, and Skip. Write the budget cap next to the store name before you walk in.",
    printLabel: "Print triage sheet",
    guideSlug: "school-supply-list",
    guideLabel: "the school supply list that quietly wrecks August",
    keywords: [
      "school supply list on a budget",
      "back to school supply checklist printable",
      "cheap school supplies triage",
      "school supply budget worksheet",
    ],
    tags: ["5-Min Prep", "Single-Page", "Seasonal", "Fillable"],
    companionGuideSlugs: [
      "the-second-bill",
      "the-dad-tax",
      "talking-to-kids-about-money",
    ],
  },
  {
    slug: "birthday-party-budget",
    publishedAt: "2026-08-14",
    title: "Birthday party budget template",
    seoTitle: "Birthday Party Budget Template (Free Printable Worksheet)",
    description:
      "Free birthday party budget template for kids: spending limit, guest count, per-kid max, spend lines, and free or low-cost alternatives. Printable worksheet for parents.",
    excerpt:
      "Pick the spending limit and the kid count first. Then cake, one activity, done.",
    intro:
      "Set the spending limit and the kid count first. The sheet does the per-kid math so venue and favor limits stay obvious. Use the free and low-cost list when the bounce house quote is a joke.",
    printLabel: "Print budget template",
    guideSlug: "birthday-party-math",
    guideLabel: "birthday party math",
    keywords: [
      "birthday party budget template",
      "kids birthday party budget worksheet",
      "birthday party budget printable",
      "cheap birthday party planning sheet",
      "low cost kids birthday ideas worksheet",
    ],
    tags: ["5-Min Prep", "Single-Page", "Fillable"],
    companionGuideSlugs: [
      "explaining-we-cant-go",
      "talking-to-kids-about-money",
      "cheap-weekend-not-just-screens",
    ],
  },
];

export function getResource(slug: string) {
  return resources.find((resource) => resource.slug === slug) ?? null;
}

export function requireResource(slug: string) {
  const resource = getResource(slug);
  if (!resource) {
    throw new Error(`Unknown resource: ${slug}`);
  }
  return resource;
}

export function otherResources(slug: string) {
  return resources.filter((resource) => resource.slug !== slug);
}

export function getResourceByGuideSlug(guideSlug: string) {
  return resources.find((resource) => resource.guideSlug === guideSlug) ?? null;
}

export const resourceIdeaMailto = `mailto:${site.email}?subject=${encodeURIComponent(
  "Printable idea for Broke Dads Club",
)}`;
