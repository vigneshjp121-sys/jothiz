import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { FALLBACK_PRODUCTS } from "@/lib/catalog-fallback";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema } from "@/lib/seo";

export function generateStaticParams() {
  return FALLBACK_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name_en,
    description: product.description_en,
    alternates: { canonical: `${SITE_CONFIG.domain}/products/${product.slug}` },
    openGraph: {
      title: product.name_en,
      description: product.description_en,
      images: [{ url: product.image_url, alt: product.name_en }]
    }
  };
}

export default async function ProductDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  const first = product.variants[0]!;
  const last = product.variants[product.variants.length - 1]!;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name_en,
    sku: product.sku,
    image: `${SITE_CONFIG.domain}${product.image_url}`,
    description: product.description_en,
    brand: { "@type": "Brand", name: "JOTHIZ" },
    offers:
      product.variants.length > 1
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: first.price_inr,
            highPrice: last.price_inr,
            offerCount: product.variants.length,
            availability: "https://schema.org/InStock",
            url: `${SITE_CONFIG.domain}/products/${product.slug}`
          }
        : {
            "@type": "Offer",
            priceCurrency: "INR",
            price: first.price_inr,
            availability: "https://schema.org/InStock",
            url: `${SITE_CONFIG.domain}/products/${product.slug}`
          }
  };

  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Country Sugar", path: "/country-sugar" },
          { name: product.short_label_en, path: `/products/${product.slug}` }
        ])}
      />
      <JsonLd data={productSchema} />
      <ProductDetailClient product={product} />
    </StorefrontShell>
  );
}
