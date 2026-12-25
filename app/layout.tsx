import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const archivo = localFont({
  src: './archivo-latin.woff2',
  weight: '400 700',
  declarations: [{ prop: 'font-stretch', value: '100% 125%' }],
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Adip JPEG | Wedding, portrait, product and event photographer',
  description:
    'Adip is an Indonesian photographer based in Bandung. See the gallery and book a wedding, portrait, product or event shoot.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
