import { isUiPreviewEnabled } from '@/lib/env';
import {
  EDITORIAL_LOOKS,
  HERO_SLIDES,
  JOURNAL_ENTRIES,
  SHOPPABLE_REELS,
  TESTIMONIALS,
} from '@/lib/fixtures/catalog';
import type {
  EditorialLook,
  HeroSlide,
  JournalEntry,
  ShoppableReel,
  Testimonial,
} from '@/types/store';

export async function getHeroSlides(): Promise<HeroSlide[]> {
  if (isUiPreviewEnabled()) {
    return HERO_SLIDES;
  }
  return HERO_SLIDES;
}

export async function getEditorialLooks(): Promise<EditorialLook[]> {
  if (isUiPreviewEnabled()) {
    return EDITORIAL_LOOKS;
  }
  return EDITORIAL_LOOKS;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (isUiPreviewEnabled()) {
    return TESTIMONIALS;
  }
  return TESTIMONIALS;
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  if (isUiPreviewEnabled()) {
    return JOURNAL_ENTRIES;
  }
  return JOURNAL_ENTRIES;
}

export async function getShoppableReels(): Promise<ShoppableReel[]> {
  if (isUiPreviewEnabled()) {
    return SHOPPABLE_REELS;
  }
  return SHOPPABLE_REELS;
}
