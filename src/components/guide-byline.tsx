import Link from "next/link";
import { siteAuthor } from "@/lib/author";

/** Author line only. priceYear / priceRefreshBy stay in frontmatter for editors, not the page. */
export function GuideByline(_props?: {
  publishedAt?: string;
  updatedAt?: string;
  priceYear?: number;
  priceRefreshBy?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-ink">
        By{" "}
        <Link
          href={siteAuthor.path}
          className="font-medium text-ink hover:text-pine"
        >
          {siteAuthor.name}
        </Link>
      </p>
    </div>
  );
}
