import React from 'react';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { MarqueeRibbon } from '@/components/home/MarqueeRibbon';
import { CategoryShowcase } from '@/components/home/CategoryShowcase';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { CeriseEditorialBand } from '@/components/home/CeriseEditorialBand';
import { BestSellersSection } from '@/components/home/BestSellersSection';
import { TrustPillars } from '@/components/home/TrustPillars';
import { AsSeenOnSection } from '@/components/home/AsSeenOnSection';
import { TestimonialsSection } from '@/components/home/TestimonialsAndJournal';
import { ShoppableReelsSection } from '@/components/home/ShoppableReelsSection';
import { getCategories, getProducts } from '@/lib/services/catalogService';
import {
  getEditorialLooks,
  getHeroSlides,
  getShoppableReels,
  getTestimonials,
} from '@/lib/services/editorialService';

export default async function HomePage() {
  const [
    heroSlides,
    categories,
    allProducts,
    editorialLooks,
    testimonials,
    shoppableReels,
  ] = await Promise.all([
    getHeroSlides(),
    getCategories(),
    getProducts(),
    getEditorialLooks(),
    getTestimonials(),
    getShoppableReels(),
  ]);

  return (
    <>
      <HeroCarousel slides={heroSlides} />
      <MarqueeRibbon />
      <CategoryShowcase categories={categories} />
      <NewArrivalsSection products={allProducts} />
      <CeriseEditorialBand />
      <BestSellersSection products={allProducts} />
      <TrustPillars />
      <AsSeenOnSection looks={editorialLooks} allProducts={allProducts} />
      <TestimonialsSection testimonials={testimonials} />
      <ShoppableReelsSection reels={shoppableReels} allProducts={allProducts} />
    </>
  );
}
