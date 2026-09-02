import { FavouritesProvider } from "@/components/storefront/FavouritesProvider";
import { CartProvider } from "@/components/storefront/CartProvider";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { CartDrawer } from "@/components/storefront/CartDrawer";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FavouritesProvider>
      <CartProvider>
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CartDrawer />
      </CartProvider>
    </FavouritesProvider>
  );
}
