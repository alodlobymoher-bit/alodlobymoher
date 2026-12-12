import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/server/db';
import { releaseExpiredOrders } from '@/lib/server/orders';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  const now = new Date();
  const released = await releaseExpiredOrders();
  const [sessions, limits] = await Promise.all([
    db.adminSession.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }),
  ]);
  return NextResponse.json({ released, sessions: sessions.count, limits: limits.count });
}
