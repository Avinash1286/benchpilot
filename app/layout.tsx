import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ??
      'https://benchpilot.abinashyadav3-141.chatgpt.site',
  ),
  title: 'BenchPilot — Agent-native electronics troubleshooting',
  description: 'A shared, safe, and inspectable evidence workspace for people and browser agents troubleshooting low-voltage electronics.',
  openGraph: {
    title: 'BenchPilot — Agent-native electronics troubleshooting',
    description: 'Human evidence. Agent structure. Shared control.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'BenchPilot — Human evidence. Agent structure. Shared control.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BenchPilot — Agent-native electronics troubleshooting',
    description: 'Human evidence. Agent structure. Shared control.',
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
