import Link from "next/link";
import { BRANCHES, FACEBOOK_URL, INSTAGRAM } from "@/lib/site-content";
import { FacebookIcon, InstagramIcon } from "@/components/storefront/SocialIcons";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "All Products" },
  { href: "/contact", label: "Contact" },
  { href: "/favourites", label: "Favourites" },
  { href: "/cart", label: "Cart" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface-muted">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold text-foreground">
              The Bakers Inn
            </p>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              Faisalabad&rsquo;s original cake house — fresh cream cakes and
              bakery favourites, baked in-house since 1987.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={INSTAGRAM.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="The Bakers Inn on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="The Bakers Inn on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Explore
            </p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-foreground hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Visit us
            </p>
            <ul className="mt-3 flex flex-col gap-4 text-sm">
              {BRANCHES.map((branch) => (
                <li key={branch.name}>
                  <p className="font-semibold text-foreground">{branch.name}</p>
                  <p className="text-muted-foreground">{branch.address}</p>
                  {branch.phone && (
                    <a
                      href={`tel:${branch.phone.replace(/\s+/g, "")}`}
                      className="text-primary hover:text-primary-hover"
                    >
                      {branch.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} The Bakers Inn. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
