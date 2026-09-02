"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FavouritesNavLink } from "@/components/storefront/FavouritesNavLink";
import { CartNavLink } from "@/components/storefront/CartNavLink";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/products", label: "All Products" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close the mobile menu on navigation. Adjusting state during render (rather
  // than in an effect) avoids an extra post-navigation render with the menu
  // still open — see https://react.dev/learn/you-might-not-need-an-effect.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
  }

  // Don't leave the page scroll-locked if the menu was open when it closes.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-xl font-bold tracking-tight text-primary">
            The Bakers Inn
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Faisalabad · est. 1987
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-sm font-medium md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-foreground hover:text-primary">
              {link.label}
            </Link>
          ))}
          <FavouritesNavLink />
          <CartNavLink />
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-muted md:hidden"
        >
          {menuOpen ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {/* The 0fr/1fr grid-row trick animates height without measuring the
          content, since the panel's height can vary (badge counts, etc). */}
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out md:hidden ${
          menuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className={`overflow-hidden border-border bg-surface transition-opacity duration-300 ease-in-out ${
            menuOpen ? "border-t opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <div className="flex flex-col divide-y divide-border px-4 text-sm font-medium">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-3 text-foreground hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <div className="py-3">
              <FavouritesNavLink />
            </div>
            <div className="py-3">
              <CartNavLink />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
