import type { Metadata } from 'next';
import { ContactBlock, PolicyPage } from '@/components/policy/PolicyPage';
import { getStoreSettings } from '@/lib/server/settings';

export const metadata: Metadata = { title: 'Returns, Exchanges & Refunds | ALO DLO' };

export default async function ReturnsPolicyPage() {
  const settings = await getStoreSettings();
  return (
    <PolicyPage
      title="Returns, Exchanges & Refunds"
      current="/policies/returns"
      intro="We want you to love every piece. Here is how exchanges, returns and refunds work."
    >
      <h2>14-day exchange</h2>
      <p>
        You can request an exchange for a different size or colour within 14 days of delivery, subject to availability.
        If the item you want is unavailable, we will issue store credit for the value of the item.
      </p>

      <h2>Conditions for an exchange or return</h2>
      <ul>
        <li>The item must be unused, unwashed and unaltered, with all original tags, packaging and dust bags.</li>
        <li>Jewellery must be returned in its original pouch and box, without signs of wear.</li>
        <li>For hygiene reasons, earrings and nose pins cannot be exchanged or returned unless they arrive damaged or defective.</li>
        <li>Items bought on final sale, gift cards and customised pieces cannot be exchanged or returned.</li>
      </ul>

      <h2>Damaged, defective or wrong items</h2>
      <p>
        If your order arrives damaged or defective, or you receive the wrong item, contact us within 48 hours of delivery
        with your order number and photos or an unboxing video. We will arrange a free pickup and send a replacement, or a
        full refund if a replacement is not available.
      </p>

      <h2>How to request an exchange or return</h2>
      <ul>
        <li>Email or WhatsApp us with your order number, the item and the reason.</li>
        <li>We will confirm within 2 business days and arrange a pickup where our courier partner serves your PIN code. If pickup is not available, we will share an address to ship the item to.</li>
        <li>Once we receive and check the item, we dispatch the exchange or process your refund.</li>
      </ul>

      <h2>Refunds</h2>
      <ul>
        <li>Approved refunds are made to the original payment method through our payment partner, Razorpay.</li>
        <li>Refunds are initiated within 5–7 business days of the returned item passing quality check. Your bank may take a further 5–7 business days to credit it.</li>
        <li>Shipping charges are refunded only if the item was damaged, defective or wrong.</li>
      </ul>

      <h2>Cancellations</h2>
      <ul>
        <li>You can cancel an order any time before it is dispatched by contacting us. Paid orders cancelled before dispatch are refunded in full.</li>
        <li>Once an order has been dispatched it cannot be cancelled, but you can request an exchange or return under this policy after delivery.</li>
        <li>We may cancel an order if an item is out of stock, if payment cannot be verified, or if the order appears fraudulent. Any amount paid is refunded in full.</li>
      </ul>

      <ContactBlock settings={settings} />
    </PolicyPage>
  );
}
