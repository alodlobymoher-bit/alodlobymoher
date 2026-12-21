import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactBlock, PolicyPage } from '@/components/policy/PolicyPage';
import { getStoreSettings } from '@/lib/server/settings';

export const metadata: Metadata = { title: 'Terms & Conditions | ALO DLO' };

export default async function TermsPage() {
  const settings = await getStoreSettings();
  const business = settings.businessName || 'ALO DLO';
  return (
    <PolicyPage title="Terms & Conditions" current="/policies/terms" intro="The terms that apply when you use this website or place an order.">
      <p>
        This website is operated by {business} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using this website or placing an
        order, you agree to these terms, together with our{' '}
        <Link href="/policies/shipping">Shipping Policy</Link>, <Link href="/policies/returns">Returns, Exchanges &amp; Refunds</Link>{' '}
        and <Link href="/policies/privacy">Privacy Policy</Link>.
      </p>

      <h2>Eligibility</h2>
      <p>You must be at least 18 years old, or use this website with the involvement of a parent or guardian, to place an order.</p>

      <h2>Products and prices</h2>
      <ul>
        <li>We describe and photograph our products as accurately as we can. Colours may look slightly different on different screens, and handcrafted pieces may vary slightly from one another.</li>
        <li>All prices are in Indian rupees (₹) and include applicable taxes. Prices shown in other currencies are estimates for convenience only; you are always charged in rupees.</li>
        <li>We may change prices or withdraw products at any time. The price you pay is the one shown at checkout when you place your order.</li>
        <li>If an item is listed at an obviously wrong price because of an error, we may cancel the order and refund any amount paid.</li>
      </ul>

      <h2>Orders</h2>
      <ul>
        <li>Placing an order is an offer to buy. A contract is formed when your payment is confirmed and the order shows as confirmed.</li>
        <li>We may decline or cancel an order, for example if an item is out of stock, payment cannot be verified, or the order appears fraudulent. Any amount paid is refunded in full.</li>
        <li>Unpaid online orders are cancelled automatically after 30 minutes and the items are released.</li>
      </ul>

      <h2>Payment</h2>
      <ul>
        <li>Payments are processed securely by Razorpay using UPI, cards, net banking, wallets and other methods it offers.</li>
        <li>We do not store your card or bank details.</li>
        <li>Discount codes cannot be combined, have no cash value, and may be withdrawn at any time. One code can be used per order.</li>
      </ul>

      <h2>Shipping, returns and refunds</h2>
      <p>
        Delivery is covered by our <Link href="/policies/shipping">Shipping Policy</Link>, and exchanges, returns,
        cancellations and refunds by our <Link href="/policies/returns">Returns, Exchanges &amp; Refunds</Link> policy.
      </p>

      <h2>Intellectual property</h2>
      <p>
        All content on this website, including the ALO DLO name and logo, product designs, photographs and text, belongs to
        {' '}{business} or its licensors. You may not copy, reproduce or use it for commercial purposes without our written permission.
      </p>

      <h2>Use of the website</h2>
      <p>
        You agree not to misuse this website, including by attempting to gain unauthorised access, interfering with its
        operation, placing fraudulent orders or using automated tools to scrape it.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, our liability for any order is limited to the amount you paid for it. We are not
        liable for indirect or consequential losses, or for delays caused by events outside our reasonable control.
        Nothing in these terms limits your rights under the Consumer Protection Act, 2019.
      </p>

      <h2>Governing law and disputes</h2>
      <p>
        These terms are governed by the laws of India. Please contact us first so we can try to resolve any concern. If it
        cannot be resolved, the courts of New Delhi, India will have jurisdiction.
      </p>

      <h2>Grievances</h2>
      <p>
        Complaints can be raised with our Grievance Officer, whose details are on our <Link href="/contact">Contact page</Link>.
        We acknowledge complaints within 48 hours and aim to resolve them within one month.
      </p>

      <h2>Changes to these terms</h2>
      <p>We may update these terms from time to time. The version on this page at the time of your order applies to it.</p>

      <ContactBlock settings={settings} />
    </PolicyPage>
  );
}
