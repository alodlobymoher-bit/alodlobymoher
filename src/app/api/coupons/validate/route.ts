import { ApiError, readBody, route } from '@/lib/server/http';
import { findCoupon } from '@/lib/server/orders';
import { couponSchema } from '@/lib/server/validation';

export const POST = route({ limit: { name: 'coupon', max: 20, windowSeconds: 600 } }, async (req) => {
  const { code } = await readBody(req, couponSchema);
  const coupon = await findCoupon(code);
  if (!coupon) throw new ApiError(404, 'That code is not valid.');
  return { code: coupon.code, percentOff: coupon.percentOff, label: coupon.label };
});
