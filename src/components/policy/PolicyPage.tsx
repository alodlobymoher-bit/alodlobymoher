import Link from 'next/link';
import type { StoreSettings } from '@/lib/store-settings';
import { telHref } from '@/lib/store-settings';

export const POLICY_LAST_UPDATED = '21 December 2026';

const LINKS = [
  { href: '/policies/shipping', label: 'Shipping' },
  { href: '/policies/returns', label: 'Returns & Exchanges' },
  { href: '/policies/privacy', label: 'Privacy' },
  { href: '/policies/terms', label: 'Terms' },
  { href: '/contact', label: 'Contact' },
];

/** Shared frame for the policy pages: heading, last-updated date, readable text and links. */
export function PolicyPage({
  title,
  intro,
  current,
  children,
}: {
  title: string;
  intro?: string;
  current: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[var(--bg-ivory)] min-h-screen">
      <section className="bg-[var(--bg-obsidian)] text-white py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-8 space-y-3">
          <p className="font-editorial text-[11px] tracking-[0.24em] uppercase text-[var(--brand-magenta-soft)]">
            Customer Care
          </p>
          <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
          {intro && <p className="text-sm text-white/75 leading-relaxed">{intro}</p>}
          <p className="text-xs text-white/50">Last updated: {POLICY_LAST_UPDATED}</p>
        </div>
      </section>

      <nav aria-label="Customer care pages" className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <ul className="mx-auto max-w-3xl px-4 sm:px-8 flex flex-wrap gap-x-5 gap-y-2 py-3 text-xs tracking-[0.12em] uppercase">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === current ? 'page' : undefined}
                className={href === current ? 'text-[var(--brand-magenta)] font-semibold' : 'text-[var(--ink-muted)] hover:text-[var(--brand-magenta)]'}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <article className="mx-auto max-w-3xl px-4 sm:px-8 py-12 text-sm leading-relaxed text-[var(--ink-primary)] [&_h2]:font-display [&_h2]:text-xl [&_h2]:mt-10 [&_h2]:mb-3 [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_li]:mb-1.5 [&_a]:text-[var(--brand-magenta)] [&_a]:underline">
        {children}
      </article>
    </div>
  );
}

/** How to reach customer care; shown at the end of each policy. */
export function ContactBlock({ settings }: { settings: StoreSettings }) {
  return (
    <>
      <h2>Contact us</h2>
      <p>For any question about this policy or your order, reach our customer care team:</p>
      <ul>
        {settings.supportEmail && (
          <li>
            Email: <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>
          </li>
        )}
        {settings.supportPhone && (
          <li>
            Phone: <a href={telHref(settings.supportPhone)}>{settings.supportPhone}</a>
            {settings.businessHours && ` (${settings.businessHours})`}
          </li>
        )}
        <li>
          Or see all the ways to reach us on our <Link href="/contact">Contact page</Link>.
        </li>
      </ul>
    </>
  );
}
