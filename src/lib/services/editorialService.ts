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
  return HERO_SLIDES;
}

export async function getEditorialLooks(): Promise<EditorialLook[]> {
  return EDITORIAL_LOOKS;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return TESTIMONIALS;
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  return JOURNAL_ENTRIES;
}

export async function getShoppableReels(): Promise<ShoppableReel[]> {
  return SHOPPABLE_REELS;
}
