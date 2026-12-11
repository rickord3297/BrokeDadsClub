import { resources, type Resource } from "@/lib/resources";

export type CategoryAccent = {
  bar: string;
  soft: string;
};

export const CATEGORY_ACCENTS: Record<string, CategoryAccent> = {
  Money: {
    bar: "bg-pine",
    soft: "bg-pine/10 text-pine",
  },
  Time: {
    bar: "bg-rust",
    soft: "bg-rust/15 text-rust-2",
  },
  Kids: {
    bar: "bg-gold",
    soft: "bg-gold/25 text-ink",
  },
  Work: {
    bar: "bg-ink",
    soft: "bg-ink/10 text-ink",
  },
  Gear: {
    bar: "bg-ink-soft",
    soft: "bg-ink-soft/15 text-ink",
  },
};

export function categoryAccent(category: string): CategoryAccent {
  return (
    CATEGORY_ACCENTS[category] ?? {
      bar: "bg-pine",
      soft: "bg-pine/10 text-pine",
    }
  );
}

export type GuideResourceTieIn = {
  href: string;
  label: string;
  kind: "printable";
};

/** Server callers pass `getLiveResources()` so content-file printables count too. */
export function resourceTieInForGuide(
  guideSlug: string,
  pool: readonly Resource[] = resources,
): GuideResourceTieIn | null {
  const resource = pool.find((item) => item.guideSlug === guideSlug);
  if (!resource) return null;
  return {
    href: `/resources/${resource.slug}`,
    label: resource.title,
    kind: "printable",
  };
}

/** "If you need..." hooks for the Keep going hub. */
const RELATED_HOOKS: Record<string, string> = {
  "the-dad-tax": "If you need the big picture on kid costs",
  "the-47-dollar-grocery-week": "If you need a week of cheap dinners",
  "school-supply-list": "If you need to survive the school list",
  "talking-to-kids-about-money": "If you need calm money talk scripts",
  "the-second-bill": "If you need to see the fees after supplies",
  "birthday-party-math": "If you need a party that stays solvent",
  "gas-station-dinner": "If you need dinner that still counts on the road",
  "cheap-weekend-not-just-screens": "If you need a weekend plan that is not just screens",
  "car-vs-daycare": "If two bills hit the same paycheck",
  "dad-math": "If DIY pride is about to buy another tool",
  "explaining-we-cant-go": "If you need a short, kind no",
  "which-tool-brand-to-buy": "If you are stuck in a battery brand war",
  "cheap-date-night": "If you need 90 minutes that feel like a date",
  "side-hustles-that-dont-steal-bedtime": "If you need cash without losing bedtime",
  "thrift-without-looking-like-a-dare": "If thrift has to look intentional",
  "how-to-handle-the-early-riser": "If 5 a.m. owns the house",
  "kids-who-dont-listen-to-mom": "If kids only listen when Dad speaks",
  "the-kid-who-wont-sleep": "If bedtime is another negotiation",
  "what-do-you-do-for-fun": "If small talk asks about hobbies you lost",
  "when-the-other-dads-vacation-photos-hit": "If their beach photos hit on a Tuesday",
  "the-lonely-dad": "If practice feels like a solo shift",
  "the-pickup-line-is-not-a-networking-event": "If pickup needs one normal line",
  "tagging-along-without-becoming-furniture": "If you keep ending up as furniture",
  "one-dad-coffee-not-a-friend-group": "If you want one coffee, not a crew",
  "the-sports-signup-fee-you-didnt-budget-for": "If the signup fee was not the real bill",
  "nfl-on-a-budget": "If football season needs a cheap plan",
  "nfl-sunday-without-a-thousand-dollar-stream": "If football season is eating the streaming budget",
  "one-nfl-game-for-four-is-a-second-vacation": "If one NFL game looks like a vacation bill",
  "nfl-home-watch-party-on-a-budget": "If you want game day without stadium money",
  "fantasy-sunday-with-your-kid-no-betting-app": "If you want fantasy with your kid, not a sportsbook",
  "disney-world-us-against-the-kids": "If Disney is turning into you vs your partner",
  "kids-first-injury-support": "If the first real injury just hit your house",
  "what-you-cut-so-the-kid-can-keep-playing-sports": "If sports stay and something else has to go",
  "dont-say-yes-to-team-parent-first-huddle": "If the first huddle wants your whole season",
  "one-halloween-costume-not-three-events": "If Halloween is turning into three costumes",
  "the-heat-bill-before-it-gets-cold": "If the first cold week is about to bill you",
  "the-week-school-closes-and-work-does-not": "If school is out and the job is not",
  "first-youth-soccer-season-gear": "If the first soccer season is a gear catalog",
  "the-class-party-signup-is-one-job": "If the class party sheet wants your whole afternoon",
  "the-extra-hour-is-not-extra-sleep": "If the extra hour did not come with any sleep",
  "the-book-fair-is-one-number": "If the book fair flyer came home with no cap",
  "the-porch-bowl-is-one-bag": "If the candy aisle wants a second bag",
  "the-loop-ends-at-8": "If Halloween night is turning into a second neighborhood",
  "four-seats-or-one-car": "If Thanksgiving is turning into four plane tickets",
  "the-basket-is-the-dinner": "If Thanksgiving dinner is turning into a second cart",
  "the-calendar-is-two-dollars": "If the advent wall wants a $35 toy calendar",
  "the-pie-is-the-assignment": "If the group text says just bring dessert",
  "the-donut-ends-at-the-bell": "If the dad breakfast wants a dance tunnel",
  "the-list-is-one-name": "If the Black Friday ad wants a second cart",
  "the-card-is-the-gift": "If the teacher gift wants a tumbler before break",
  "the-car-leaves-before-noon": "If the Thanksgiving drive wants a 3 p.m. start",
  "the-tree-is-one-price": "If the lot wants a taller tree than the stand",
  "the-photo-is-one-pose": "If the Santa line wants a photo package",
  "the-label-is-one-date": "If the counter wants Express for a gift that can wait",
  "the-envelope-is-five-dollars": "If the holiday shop envelope wants every name",
  "the-ticket-is-one-adult": "If the winter concert wants a row of adults",
  "the-swap-is-five-dollars": "If the class swap wants ten dollars",
  "the-bow-is-the-sweater": "If ugly sweater day wants a new sweater",
  "dropping-one-activity-so-the-week-can-breathe": "If the week needs one less activity",
  "packing-school-lunch-without-a-guilt-spiral": "If school lunch is a second grocery trip",
  "second-grocery-trip-blows-the-week": "If a second grocery trip is blowing the week",
  "the-after-school-collapse-is-not-a-bad-kid": "If pickup ends in a meltdown",
  "when-you-yelled-and-youre-the-last-one-awake": "If you yelled and you are still awake",
};

export function relatedGuideHook(slug: string, category: string): string {
  return (
    RELATED_HOOKS[slug] ?? `If you need more on ${category.toLowerCase()}`
  );
}
