import { NextResponse } from 'next/server';
import { getCatalog } from '@/lib/server/catalog';

// Served from the static cache; admin changes revalidate it.
export const dynamic = 'force-static';
export const revalidate = 3600;

export async function GET() {
  return NextResponse.json({ products: (await getCatalog()).products });
}
