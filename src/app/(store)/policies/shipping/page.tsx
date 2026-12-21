import type { Metadata } from 'next';
import { ContactBlock, PolicyPage } from '@/components/policy/PolicyPage';
import { FREE_SHIPPING_THRESHOLD_INR, SHIPPING_FEE_INR } from '@/lib/pricing';
import { getStoreSettings } from '@/lib/server/settings';

export const metadata: Metadata = { title: 'Shipping Policy | ALO DLO' };

const inr = (value: number) => `₹${new Intl.NumberFormat('en-IN').format(value)}`;

export default async function ShippingPolicyPage() {
  const settings = await getStoreSettings();
  return (
    <PolicyPage title="Shipping Policy" current="/policies/shipping" intro="Where we deliver, what it costs and how long it takes.">
      <h2>Where we ship</h2>
      <p>We currently deliver to addresses within India only. We do not ship internationally at this time.</p>

      <h2>Shipping charges</h2>
      <ul>
        <li>Orders of {inr(FREE_SHIPPING_THRESHOLD_INR)} or more (after any discount) ship free.</li>
        <li>Orders below {inr(FREE_SHIPPING_THRESHOLD_INR)} carry a flat shipping charge of {inr(SHIPPING_FEE_INR)}.</li>
        <li>The shipping charge is shown in your bag and at checkout before you pay.</li>
      </ul>

      <h2>Processing and delivery times</h2>
      <ul>
        <li>Orders are packed and dispatched within 2–4 business days of payment confirmation.</li>
        <li>Delivery usually takes 3–7 business days after dispatch, depending on your location. Remote areas may take longer.</li>
        <li>Orders are not dispatched on Sundays or public holidays.</li>
        <li>During sales, festive periods or events outside our control (weather, strikes, courier delays) delivery may take longer. We will keep you informed.</li>
      </ul>

      <h2>Order confirmation and tracking</h2>
      <p>
        Every order has its own order page, linked in your confirmation, where you can check its status. Once your order
        ships, we share the courier name and tracking number there and by email.
      </p>

      <h2>Unpaid orders</h2>
      <p>
        Items in an order are reserved for you while payment is completed. If an online payment is not completed within
        30 minutes, the order is cancelled automatically and the items are released.
      </p>

      <h2>Delivery issues</h2>
      <ul>
        <li>Please check that your address, PIN code and phone number are correct at checkout. We are not responsible for delays caused by incorrect details.</li>
        <li>If a parcel arrives damaged or appears tampered with, please do not accept it, or record an unboxing video and contact us within 48 hours of delivery.</li>
        <li>If your order shows as delivered but you have not received it, contact us within 48 hours and we will raise it with the courier.</li>
      </ul>

      <ContactBlock settings={settings} />
    </PolicyPage>
  );
}
