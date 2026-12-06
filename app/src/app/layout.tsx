import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { LangProvider } from '@/lib/LangContext';

export const metadata: Metadata = {
  title: 'SentinelTools: 540+ Free Online Tools, No Upload',
  description:
    '548 free online tools for PDFs, images, video, design, code, data and more. No sign-up, no upload: everything runs in your browser.',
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
