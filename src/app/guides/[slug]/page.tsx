import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionBox } from "@/components/guide-action-box";
import { FieldChecklist } from "@/components/field-checklist";
import { GuideAuthorBio } from "@/components/guide-author-bio";
import { GuideByline } from "@/components/guide-byline";
import { GuideBreadcrumbs } from "@/components/guide-breadcrumbs";
import {
  GuideCompanionPrintables,
  GuidePrintableEmbed,
} from "@/components/guide-companion-tools";
import { GuideEmailCta } from "@/components/guide-email-cta";
import { GuideFaqAccordion } from "@/components/guide-faq";
import { GuideFeedback } from "@/components/guide-feedback";
import { GuideKeepGoing } from "@/components/guide-keep-going";
import { GuideMarkdown } from "@/components/guide-markdown";
import { GuideStickyBar } from "@/components/guide-sticky-bar";
import { GuideTableOfContents } from "@/components/guide-toc";
import { GuideThePoint } from "@/components/guide-the-point";
import { GuideViewTracker } from "@/components/guide-view-tracker";
import { InlineEmailBar } from "@/components/inline-email-bar";
import { GuideRecipeSignup } from "@/components/guide-recipe-signup";
import { ReadingProgress } from "@/components/reading-progress";
import { ShareGuide } from "@/components/share-guide";
import { GuideProductCta } from "@/components/guide-product-cta";
import {
  extractTocHeadings,
  partitionGuideBody,
  splitAtMiddleHeading,
} from "@/lib/guide-content";
import {
  guideShowsEarlySignup,
  guideSignupCopy,
} from "@/lib/guide-signup-cta";
import { getProduct } from "@/lib/products";
import {
  getGuide,
  getGuides,
  getRelatedGuides,
  guideKeywords,
  splitGuideIntro,
  toGuideListItem,
} from "@/lib/guides";
import { getLiveResourceForGuide, otherLiveResources } from "@/lib/printables";
import { authorBio, authorJsonLd } from "@/lib/author";
import { formatDate } from "@/lib/format";
import { guideCategoryPath, guideSchemaDate } from "@/lib/guide-pillars";
import { JsonLd } from "@/components/json-ld";
import {
  NOINDEX,
  ORGANIZATION_ID,
  absoluteUrl,
  guideMetaDescription,
  guideMetaTitle,
} from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getGuides().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide not found", ...NOINDEX };

  const url = absoluteUrl(`/guides/${guide.slug}`);
  const title = guideMetaTitle(guide);
  const description = guideMetaDescription(guide);
  const keywords = guideKeywords(guide);

  const ogImage = {
    url: absoluteUrl(`/guides/${guide.slug}/opengraph-image`),
    width: 1200,
    height: 630,
    alt: guide.title,
  };

  return {
    title: { absolute: title },
    description,
    keywords,
    authors: [{ name: authorBio().name, url: absoluteUrl(authorBio().aboutHref) }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: site.name,
      locale: "en_US",
      publishedTime: guideSchemaDate(guide.publishedAt),
      modifiedTime: guideSchemaDate(guide.updatedAt),
      section: guide.category,
      tags: keywords,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImage.url, alt: guide.title }],
    },
  };
}

export default async function GuidePage({
  params,
}: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const url = absoluteUrl(`/guides/${guide.slug}`);
  const description = guideMetaDescription(guide);
  const keywords = guideKeywords(guide);
  const related = getRelatedGuides(guide, 6).map((item) =>
    toGuideListItem(item),
  );
  const nextGuide = guide.nextGuide ? getGuide(guide.nextGuide) : null;
  const actionSteps = [guide.action].filter((step) => step.trim());
  const [intro, body] = splitGuideIntro(guide.content);
  const { fieldProtocol, main, thePoint } = partitionGuideBody(body);
  const headings = extractTocHeadings(main);
  const [mainFirst, mainSecond] = splitAtMiddleHeading(main);
  const ctaProduct = guide.productCta ? await getProduct(guide.productCta.slug) : null;
  const headingCounts = new Map<string, number>();
  const companionPrintable = getLiveResourceForGuide(guide.slug);
  const showToc = headings.length >= 2;
  const showEarlySignup = guideShowsEarlySignup(guide);
  const earlySignupCopy = guideSignupCopy(guide.slug);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description,
    url,
    inLanguage: "en-US",
    isAccessibleForFree: true,
    datePublished: guideSchemaDate(guide.publishedAt),
    dateModified: guideSchemaDate(guide.updatedAt),
    author: authorJsonLd(),
    publisher: { "@id": ORGANIZATION_ID },
    image: [
      {
        "@type": "ImageObject",
        url: absoluteUrl(`/guides/${guide.slug}/opengraph-image`),
        width: 1200,
        height: 630,
      },
    ],
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: keywords.join(", "),
    articleSection: guide.category,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: site.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Guides",
        item: `${site.url}/guides`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.category,
        item: `${site.url}${guideCategoryPath(guide.category)}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: guide.title,
        item: url,
      },
    ],
  };

  const faqLd =
    guide.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: guide.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <GuideViewTracker slug={guide.slug} category={guide.category} />
      <ReadingProgress slug={guide.slug} />
      <GuideStickyBar
        title={guide.title}
        url={url}
        slug={guide.slug}
        listCta={showEarlySignup}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <JsonLd data={faqLd ? [articleLd, breadcrumbLd, faqLd] : [articleLd, breadcrumbLd]} />

        <GuideBreadcrumbs category={guide.category} title={guide.title} />

        <div
          className={
            showToc
              ? "mt-8 lg:grid lg:grid-cols-[minmax(0,42rem)_13rem] lg:items-start lg:justify-between lg:gap-12"
              : "mt-8"
          }
        >
          <article data-reading-progress className="min-w-0 max-w-3xl pb-6">
            <h1 className="font-display text-4xl leading-tight sm:text-5xl">
              {guide.title}
            </h1>
            {guide.subtitle ? (
              <p className="mt-3 font-display text-xl leading-snug text-ink-soft sm:text-2xl">
                {guide.subtitle}
              </p>
            ) : null}
            <p className="mt-3 text-sm text-ink-soft">
              <time dateTime={guide.publishedAt}>
                Published {formatDate(guide.publishedAt)}
              </time>
              <span className="mx-2 text-rule" aria-hidden>
                ·
              </span>
              <time dateTime={guide.updatedAt}>
                Updated {formatDate(guide.updatedAt)}
              </time>
            </p>
            <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
              <GuideByline
                publishedAt={guide.publishedAt}
                updatedAt={guide.updatedAt}
                priceYear={guide.priceYear}
                priceRefreshBy={guide.priceRefreshBy}
              />
              <ShareGuide title={guide.title} url={url} slug={guide.slug} />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-rust">
              {guide.category} · {guide.readTime}
            </p>

            <div className="prose-guide mt-6">
              <GuideMarkdown
                content={intro}
                headingCounts={headingCounts}
                currentSlug={guide.slug}
              />
            </div>

            {fieldProtocol ? (
              <FieldChecklist protocol={fieldProtocol} />
            ) : (
              <ActionBox steps={actionSteps} />
            )}

            {showEarlySignup ? (
              <InlineEmailBar
                embedded
                source={`guide-inline:${guide.slug}`}
                title={earlySignupCopy?.title}
                body={earlySignupCopy?.body}
                submitLabel={earlySignupCopy?.button}
              />
            ) : null}

            {companionPrintable ? (
              <GuidePrintableEmbed
                resource={companionPrintable}
                placement="inline"
              />
            ) : null}

            {showToc ? (
              <GuideTableOfContents
                headings={headings}
                includeFaq={guide.faq.length > 0}
                includeKeepGoing={related.length > 0}
                variant="mobile"
              />
            ) : null}

            {mainFirst ? (
              <div className="prose-guide mt-8">
                <GuideMarkdown
                  content={mainFirst}
                  headingCounts={headingCounts}
                  currentSlug={guide.slug}
                />
              </div>
            ) : null}

            {guide.productCta && ctaProduct ? (
              <GuideProductCta
                headline={guide.productCta.headline}
                description={guide.productCta.description}
                productTitle={ctaProduct.name}
                productHref={`/shop/${ctaProduct.slug}`}
                productImage={ctaProduct.images?.[0]?.src ?? ctaProduct.image}
                badgeText={guide.productCta.badge}
              />
            ) : null}

            {mainSecond ? (
              <div className="prose-guide">
                <GuideMarkdown
                  content={mainSecond}
                  headingCounts={headingCounts}
                  currentSlug={guide.slug}
                />
              </div>
            ) : null}

            {guide.slug === "the-47-dollar-grocery-week" ? (
              <GuideRecipeSignup guideSlug={guide.slug} />
            ) : null}

            <GuideThePoint
              content={thePoint}
              headingCounts={headingCounts}
              currentSlug={guide.slug}
            />

            {guide.faq.length > 0 ? (
              <GuideFaqAccordion items={guide.faq} />
            ) : null}

            <GuideCompanionPrintables
              printables={
                companionPrintable
                  ? otherLiveResources(companionPrintable.slug)
                  : []
              }
            />

            <GuideKeepGoing guides={related} />

            <GuideAuthorBio />

            <GuideEmailCta
              source={`guide:${guide.slug}`}
              successHref={
                nextGuide
                  ? `/guides/${nextGuide.slug}`
                  : "/resources/grocery-week-checklist"
              }
              successLinkLabel={
                nextGuide
                  ? `Read next: ${nextGuide.title}`
                  : "Print the grocery checklist"
              }
            />

            <GuideFeedback slug={guide.slug} />

            <p className="mt-10 border-t border-rule pt-6 text-sm">
              <Link href="/guides" className="text-pine hover:text-rust">
                ← All guides
              </Link>
              <span className="mx-2 text-rule">·</span>
              <Link
                href={guideCategoryPath(guide.category)}
                className="text-pine hover:text-rust"
              >
                More in {guide.category}
              </Link>
            </p>
          </article>

          {showToc ? (
            <aside className="hidden min-w-0 lg:block">
              <GuideTableOfContents
                headings={headings}
                includeFaq={guide.faq.length > 0}
                includeKeepGoing={related.length > 0}
                variant="desktop"
              />
            </aside>
          ) : null}
        </div>
      </div>
    </>
  );
}
