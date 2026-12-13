import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { LangProvider } from '@/lib/LangContext';

export const metadata: Metadata = {
  metadataBase: new URL('https://tools.techsentinel.fr'),
  applicationName: 'SentinelTools',
  title: {
    default: 'SentinelTools — 686 Free Local Browser Tools (TechSentinel)',
    template: '%s — SentinelTools',
  },
  description:
    '686 free online tools for PDFs, images, video, design, code, data, security, and network diagnostics. Privacy-first: no sign-up, no upload, everything runs locally in your browser.',
  keywords: [
    'SentinelTools', 'TechSentinel', 'local tools', 'privacy-first', 'PDF tools',
    'image converter', 'network calculator', 'CIDR', 'DNS-over-HTTPS', 'developer tools',
  ],
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    siteName: 'SentinelTools',
    title: 'SentinelTools — 686 Free Local Browser Tools',
    description:
      'PDF, images, data, code, security, media, and network tools running 100% locally in your browser. Zero upload, zero tracking.',
    url: 'https://tools.techsentinel.fr',
  },
  twitter: {
    card: 'summary',
    title: 'SentinelTools — 686 Free Local Browser Tools',
    description:
      '686 privacy-first tools running locally in your browser. No account, no upload.',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <LangProvider><AppShell>{children}</AppShell></LangProvider>
      </body>
    </html>
  );
}
