import type { Metadata } from "next";
import { ShopExplorer } from "@/components/shop-explorer";
import { ShopFaq } from "@/components/shop-faq";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo";
import { getShopLineupProducts } from "@/lib/products";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Shop: Dad Tees from $19.99, Caps, and Pins",
  description:
    "Broke Dads Club tees from $19.99, plus a cap, a mug, and a $5 pin. Merch sales help keep the free dad guides and printables free.",
  path: "/shop",
  keywords: [
    "dad merch",
    "dad apparel",
    "broke dads club shirt",
    "dad hoodie",
    "family budget club wear",
  ],
});

export default async function ShopPage() {
  const products = await getShopLineupProducts();
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Broke Dads Club shop",
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${site.url}/shop/${product.slug}`,
      name: product.name,
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <JsonLd data={itemListLd} />
      <h1 className="font-display text-5xl">The Shop</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
        Tees from $19.99, one cap, one mug, and a $5 pin. Every piece supports
        free tools and guides for dads.
      </p>
      {site.social.find((item) => item.label === "Etsy") ? (
        <p className="mt-3 text-sm text-ink-soft">
          Prefer Etsy checkout?{" "}
          <a
            href={site.social.find((item) => item.label === "Etsy")!.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-pine transition hover:text-rust"
          >
            Shop on Etsy
          </a>
        </p>
      ) : null}
      <ShopExplorer products={products} />
      <ShopFaq />
    </div>
  );
}