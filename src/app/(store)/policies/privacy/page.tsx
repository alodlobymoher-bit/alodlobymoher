import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactBlock, PolicyPage } from '@/components/policy/PolicyPage';
import { getStoreSettings } from '@/lib/server/settings';

export const metadata: Metadata = { title: 'Privacy Policy | ALO DLO' };

export default async function PrivacyPolicyPage() {
  const settings = await getStoreSettings();
  const business = settings.businessName || 'ALO DLO';
  return (
    <PolicyPage
      title="Privacy Policy"
      current="/policies/privacy"
      intro={`How ${business} collects, uses and protects your personal data.`}
    >
      <p>
        This policy explains what personal data {business} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when you use
        this website, why we collect it, and your rights. We process personal data in line with the Information Technology
        Act, 2000 and the Digital Personal Data Protection Act, 2023.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Order details:</strong> your name, email address, phone number, delivery address and the items you order, including any gift note.</li>
        <li><strong>Payment details:</strong> payments are processed by Razorpay. We never see or store your card, UPI or bank login details; we only receive a payment reference and its status.</li>
        <li><strong>Newsletter:</strong> your email address, if you choose to join our mailing list.</li>
        <li><strong>Messages:</strong> anything you send us by email, phone or WhatsApp.</li>
      </ul>

      <h2>What is stored on your device</h2>
      <p>
        Your bag, wishlist, currency choice and gift options are saved in your own browser (local storage) so they are
        still there when you return. This information stays on your device and is not sent to us until you place an order.
        We do not use advertising or tracking cookies, and we do not run third-party analytics.
      </p>

      <h2>How we use your data</h2>
      <ul>
        <li>To process, deliver and support your order, including exchanges, returns and refunds.</li>
        <li>To send emails about your order, such as confirmation, dispatch and delivery updates.</li>
        <li>To send our newsletter, only if you subscribed. You can unsubscribe at any time using the link in any newsletter.</li>
        <li>To prevent fraud and keep the website secure.</li>
        <li>To meet our legal, tax and accounting obligations.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>We never sell your personal data. We share it only with service providers who help us run the store:</p>
      <ul>
        <li>Razorpay, to process payments and refunds.</li>
        <li>Our courier partners, to deliver your order (name, phone number and address only).</li>
        <li>Brevo, to send order emails and our newsletter.</li>
        <li>Vercel (website hosting), Neon (database) and Cloudinary (product images), which host the website and its data.</li>
      </ul>
      <p>We may also disclose data where required by law or to protect our rights, customers or the public.</p>

      <h2>How long we keep it</h2>
      <p>
        We keep order records for as long as tax and accounting laws require. Newsletter subscriptions are kept until you
        unsubscribe. You can ask us to delete other data at any time.
      </p>

      <h2>How we protect it</h2>
      <p>
        The website is served only over encrypted HTTPS connections, access to customer data is limited to authorised
        staff, and payment details are handled entirely by Razorpay, a PCI-DSS compliant payment gateway.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see the personal data we hold about you, correct it, or have it erased (except where we must keep
        it by law). You can also withdraw consent for marketing emails at any time. To make a request, contact us using
        the details below or reach our Grievance Officer on the <Link href="/contact">Contact page</Link>. We will respond
        within 30 days.
      </p>

      <h2>Children</h2>
      <p>This website is not intended for anyone under 18. We do not knowingly collect data from children.</p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy from time to time. The date at the top of this page shows when it last changed.</p>

      <ContactBlock settings={settings} />
    </PolicyPage>
  );
}
