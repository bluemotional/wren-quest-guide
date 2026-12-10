import type { Metadata, Viewport } from 'next';
import './globals.css';
import './quest-journal.css';

// Set SITE_URL to the public deployment origin before submitting the project.
const siteUrl = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');
const title = 'Wren | Voice Quest Guide for WoW Forever';
const description = 'Ask for quest help out loud without switching out of WoW Forever. Wren tells you where to find NPCs and how to finish Northshire quests while you play.';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: title,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: title,
    title,
    description,
    images: [{
      url: '/social-preview.png',
      width: 1200,
      height: 630,
      alt: 'Wren — your English voice companion for WoW Forever, levels 1–6.',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/social-preview.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/guide-icon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full min-h-screen">{children}</body>
    </html>
  );
}
