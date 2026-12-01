import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/layout/CartDrawer';

export const metadata: Metadata = {
  title: "L'Artisan 3D Atelier Cafe | Premium Immersive Coffee Experience",
  description: "Experience artisanal micro-roasted coffee, precision pour-overs, and handcrafted French pastries in an immersive 3D digital flagship.",
  keywords: ["3D Cafe", "Specialty Coffee", "Pour-Over", "Artisanal Roaster", "L'Artisan", "Bakery"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-cafe-950 text-cafe-100 min-h-screen flex flex-col antialiased selection:bg-cafe-gold selection:text-cafe-950">
        <Navbar />
        <main className="flex-1 pt-20">
          {children}
        </main>
        <CartDrawer />
        <Footer />
      </body>
    </html>
  );
}
