import type { Metadata } from 'next';
import { DM_Sans, Playfair_Display, Tenor_Sans } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const tenorSans = Tenor_Sans({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-editorial',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ALO DLO — Contemporary Clothing, Anti-Tarnish Jewellery & Artisanal Bags',
  description:
    'Discover ALO DLO: evolved heritage tailoring, waterproof 18K anti-tarnish statement jewellery, and architectural handbags wrapped in our signature cerise carrier.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable} ${tenorSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[var(--bg-ivory)] text-[var(--ink-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
