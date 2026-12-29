import { formatMoney } from "@/lib/format";
import type { NewsletterIssue, ShopPickDisplay } from "@/lib/newsletter-model";
import { getProduct, productPriceRange, SHOP_LINEUP_SLUGS } from "@/lib/products";

const DEFAULT_NOTE = "Every sale keeps the guides and printables free.";

/** Only an issue that names a shop pick shows one. No automatic rotation. */
export async function resolveIssueShopPick(
  issue: Pick<NewsletterIssue, "issueNumber" | "shopPick">,
): Promise<ShopPickDisplay | null> {
  const slug = issue.shopPick?.slug;
  if (!slug || !SHOP_LINEUP_SLUGS.includes(slug)) return null;
  const product = await getProduct(slug);
  if (!product) return null;
  const { min, max } = productPriceRange(product);
  return {
    name: product.name,
    href: `/shop/${product.slug}`,
    price: min === max ? formatMoney(min) : `From ${formatMoney(min)}`,
    note: issue.shopPick?.note || DEFAULT_NOTE,
  };
}
