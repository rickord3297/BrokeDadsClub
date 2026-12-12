import { LeadMagnetForm } from "@/components/lead-magnet-form";
import { getLeadMagnet } from "@/lib/lead-magnets";

/** Separate email-gated recipe PDF for the $47 grocery guide. */
export function GuideRecipeSignup({ guideSlug }: { guideSlug: string }) {
  const magnet = getLeadMagnet("week-dinner-recipes");
  if (!magnet) return null;

  return (
    <aside
      id="meal-recipes"
      className="mt-10 scroll-mt-28 rounded-2xl border border-rust/25 border-l-[3px] border-l-rust bg-rust/[0.06] px-5 py-6 sm:px-7"
      aria-label="Free dinner recipes download"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rust">
        Separate download
      </p>
      <h2 className="mt-2 font-display text-2xl leading-snug text-ink sm:text-[1.75rem]">
        Get the 7 simple dinner recipes
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
        Fridge-ready sheet: each night uses a few ingredients from this cart.
        Monday&apos;s chicken is Tuesday&apos;s quesadillas. Different signup from
        the grocery checklist, so you only grab what you need.
      </p>
      <div className="mt-5 max-w-md">
        <LeadMagnetForm
          slug={magnet.slug}
          fileName={magnet.fileName}
          source={`guide-recipes:${guideSlug}`}
          storeSource
          submitLabel="Send me the recipes"
        />
      </div>
    </aside>
  );
}
