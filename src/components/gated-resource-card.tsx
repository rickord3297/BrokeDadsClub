import Link from "next/link";
import { ResourcePreview } from "@/components/resource-preview";
import type { Resource } from "@/lib/resources";

const PREVIEW_POINTS = [
  "Seven dinners for $42.58. The big items cover two nights",
  "Swap box for store markdowns without blowing the week",
  "Fillable on your phone or print. No email needed",
];

function CardSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rust">
        {label}
      </p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** Homepage preview. The checklist itself stays free. */
export function GatedResourceCard({
  resource,
  preview,
}: {
  resource: Resource;
  /** Replaces the default card preview, e.g. when the page already shows that card higher up. */
  preview?: React.ReactNode;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-rule bg-paper shadow-sm shadow-ink/5">
      <div className="p-6 sm:p-8 lg:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rust">
          Free checklist · no email wall
        </p>
        <h3 className="mt-2 font-display text-2xl leading-tight sm:text-[1.75rem]">
          {resource.title}
        </h3>

        <div className="mt-5 space-y-5">
          <CardSection label="What it is">
            <p className="text-sm leading-6 text-ink-soft">{resource.excerpt}</p>
          </CardSection>
          <CardSection label="Details">
            <ul className="space-y-2 text-sm leading-6 text-ink">
              {PREVIEW_POINTS.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-pine" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              {resource.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-pine/20 bg-pine/[0.06] px-2.5 py-1 text-[11px] font-medium tracking-wide text-pine"
                >
                  {tag}
                </span>
              ))}
            </div>
          </CardSection>
        </div>

        <div className="mt-6 flex justify-center bg-paper-2/50 p-6 sm:p-8">
          {preview ?? <ResourcePreview resource={resource} variant="card" />}
        </div>

        <div className="mt-6">
          <Link
            href={`/resources/${resource.slug}`}
            className="inline-flex h-11 items-center rounded-full bg-pine px-5 text-sm font-semibold text-paper transition hover:bg-pine-2"
          >
            Open the free checklist
          </Link>
        </div>
        <p className="mt-4 text-sm leading-6 text-ink-soft">
          <Link
            href={`/guides/${resource.guideSlug}`}
            className="font-medium text-pine hover:text-rust"
          >
            Read {resource.guideLabel} →
          </Link>
        </p>
      </div>
    </article>
  );
}
