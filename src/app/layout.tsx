import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReelBrief — Deterministic Reel Script Templates',
  description: 'Four-field brief to three fixed reel-script templates.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
