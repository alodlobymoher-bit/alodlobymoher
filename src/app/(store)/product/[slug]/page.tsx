import React from 'react';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';
import {
  getPairedProducts,
  getProductBySlug,
  getProducts,
} from '@/lib/services/catalogService';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 86400;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [pairedProducts, sameCategory] = await Promise.all([
    getPairedProducts(product),
    getProducts({ category: product.categorySlug }),
  ]);

  const relatedProducts = sameCategory
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      pairedProducts={pairedProducts}
      relatedProducts={relatedProducts}
    />
  );
}
