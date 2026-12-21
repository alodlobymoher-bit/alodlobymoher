import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PolicyPage } from '@/components/policy/PolicyPage';
import { getStoreSettings } from '@/lib/server/settings';
import { instagramHref, telHref, whatsappHref } from '@/lib/store-settings';

export const metadata: Metadata = { title: 'Contact Us | ALO DLO' };

function Row({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5">
      <Icon className="w-5 h-5 shrink-0 text-[var(--brand-magenta)] mt-0.5" aria-hidden />
      <div className="space-y-1">
        <p className="font-editorial text-[11px] tracking-[0.2em] uppercase text-[var(--ink-muted)] !mb-0">{label}</p>
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}

export default async function ContactPage() {
  const s = await getStoreSettings();
  const business = s.businessName || 'ALO DLO';

  return (
    <PolicyPage
      title="Contact Us"
      current="/contact"
      intro="Questions about an order, sizing, styling or an exchange? Our customer care team is happy to help."
    >
      <div className="grid sm:grid-cols-2 gap-4">
        {s.supportEmail && (
          <Row icon={Mail} label="Email">
            <a href={`mailto:${s.supportEmail}`} className="break-all">{s.supportEmail}</a>
          </Row>
        )}
        {s.supportPhone && (
          <Row icon={Phone} label="Phone">
            <a href={telHref(s.supportPhone)}>{s.supportPhone}</a>
          </Row>
        )}
        {s.whatsappNumber && (
          <Row icon={MessageCircle} label="WhatsApp">
            <a href={whatsappHref(s.whatsappNumber)} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a>
          </Row>
        )}
        {s.businessHours && (
          <Row icon={Clock} label="Customer care hours">
            {s.businessHours}
          </Row>
        )}
        {s.address && (
          <Row icon={MapPin} label="Registered address">
            <span className="whitespace-pre-line">{s.address}</span>
          </Row>
        )}
        {s.instagramHandle && (
          <Row icon={Instagram} label="Instagram">
            <a href={instagramHref(s.instagramHandle)} target="_blank" rel="noopener noreferrer">@{s.instagramHandle}</a>
          </Row>
        )}
      </div>

      <h2>About your order</h2>
      <p>
        Please include your order number (for example AD-100001) when you write to us. You can check the status of any
        order on the order page linked in your confirmation. For exchanges and returns, see our{' '}
        <Link href="/policies/returns">Returns, Exchanges &amp; Refunds</Link> policy.
      </p>

      <h2>Grievance Officer</h2>
      <p>
        In accordance with the Consumer Protection (E-Commerce) Rules, 2020, you can raise a complaint with our Grievance
        Officer. We acknowledge every complaint within 48 hours and aim to resolve it within one month.
      </p>
      <ul>
        <li>Name: {s.grievanceOfficer || `Customer Care Team, ${business}`}</li>
        {s.supportEmail && (
          <li>
            Email: <a href={`mailto:${s.supportEmail}`}>{s.supportEmail}</a>
          </li>
        )}
        {s.supportPhone && (
          <li>
            Phone: <a href={telHref(s.supportPhone)}>{s.supportPhone}</a>
          </li>
        )}
        {s.address && <li className="whitespace-pre-line">Address: {s.address}</li>}
      </ul>
    </PolicyPage>
  );
}
