import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SafeHer — Instant SOS Platform',
  description: 'Your silent guardian, always with you',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground overflow-x-hidden min-h-screen">
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-[-80px] left-[-80px] w-[350px] h-[350px] bg-primary/20 rounded-full blur-[80px] animate-pulse"></div>
          <div className="absolute bottom-[-60px] right-[-60px] w-[280px] h-[280px] bg-accent/20 rounded-full blur-[80px] animate-pulse delay-1000"></div>
        </div>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
