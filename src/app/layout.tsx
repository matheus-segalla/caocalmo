import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'CãoCalmo',
  description:
    'PWA para tutores de cães de apartamento no Brasil. Foco em xixi no tapete, latidos e ansiedade de separação.',
};

export const viewport: Viewport = {
  themeColor: '#2D6A5B',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
