import { formatMoney } from "@/lib/format";
import type { NewsletterIssue, ShopPickDisplay } from "@/lib/newsletter-model";
import { getProduct, productPriceRange, SHOP_LINEUP_SLUGS } from "@/lib/products";

const DEFAULT_NOTE = "Every sale keeps the guides and printables free.";

/** The issue's own pick, or the lineup item for this issue number when it has none. */
export async function resolveIssueShopPick(
  issue: Pick<NewsletterIssue, "issueNumber" | "shopPick">,
): Promise<ShopPickDisplay | null> {
  const slug =
    issue.shopPick?.slug ??
    SHOP_LINEUP_SLUGS[(issue.issueNumber - 1) % SHOP_LINEUP_SLUGS.length];
  const product = slug ? await getProduct(slug) : null;
  if (!product) return null;
  const { min, max } = productPriceRange(product);
  return {
    name: product.name,
    href: `/shop/${product.slug}`,
    price: min === max ? formatMoney(min) : `From ${formatMoney(min)}`,
    note: issue.shopPick?.note || DEFAULT_NOTE,
  };
}
