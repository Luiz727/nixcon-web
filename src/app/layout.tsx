import type { Metadata } from 'next';
import { Inter } from 'next/font/google'; // Import from next/font
import './globals.css';
import { AppProviders } from '@/app/AppProviders';
import { Toaster } from '@/components/ui/toaster';

// Load the Inter font with the latin subset
const inter = Inter({ 
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter', // Optional: Define a CSS variable
});

export const metadata: Metadata = {
  title: 'Nixcon Fiscal',
  description: 'SaaS Fiscal multi-empresa',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      {/* The <head> links are no longer necessary and have been removed */}
      <body className={`${inter.variable} font-sans antialiased`}> {/* Apply font via CSS variable */}
        <AppProviders>{children}</AppProviders>
        <Toaster />
      </body>
    </html>
  );
}
