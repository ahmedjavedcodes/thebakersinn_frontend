import type { Metadata } from "next";
import Link from "next/link";
import {
  BRANCHES,
  FACEBOOK_URL,
  INSTAGRAM,
  whatsappChatUrl,
} from "@/lib/site-content";
import {
  FacebookIcon,
  InstagramIcon,
  PhoneIcon,
  WhatsappIcon,
} from "@/components/storefront/SocialIcons";
import { ScrollReveal } from "@/components/storefront/ScrollReveal";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with The Bakers Inn — chat on WhatsApp, call a branch, or find us on D-Ground and Heaven Habitat, Faisalabad.",
};

const PRIMARY_PHONE = BRANCHES[0].phone;

const CONTACT_METHODS = [
  {
    icon: WhatsappIcon,
    label: "WhatsApp",
    value: "Chat with us",
    href: whatsappChatUrl("Hi! I have a question for The Bakers Inn."),
  },
  {
    icon: PhoneIcon,
    label: "Call",
    value: PRIMARY_PHONE,
    href: `tel:${PRIMARY_PHONE.replace(/\s+/g, "")}`,
  },
  {
    icon: InstagramIcon,
    label: "Instagram",
    value: INSTAGRAM.handle,
    href: INSTAGRAM.url,
  },
  {
    icon: FacebookIcon,
    label: "Facebook",
    value: "The Bakers Inn",
    href: FACEBOOK_URL,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          We&rsquo;re here to help
        </p>
        <h1 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Contact us
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Questions about an order, a custom cake, or just want to say hi —
          reach us however&rsquo;s easiest.
        </p>
      </section>

      <ScrollReveal
        stagger
        className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        {CONTACT_METHODS.map((method) => (
          <a
            key={method.label}
            href={method.href}
            target={method.href.startsWith("tel:") ? undefined : "_blank"}
            rel={
              method.href.startsWith("tel:") ? undefined : "noopener noreferrer"
            }
            className="group flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-6 text-center transition-colors hover:border-primary"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              <method.icon className="h-5 w-5" />
            </span>
            <span>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {method.label}
              </p>
              <p className="mt-1 font-semibold text-foreground group-hover:text-primary">
                {method.value}
              </p>
            </span>
          </a>
        ))}
      </ScrollReveal>

      <section className="mt-20">
        <h2 className="text-center font-display text-2xl font-bold text-foreground">
          Visit us
        </h2>
        <ScrollReveal
          stagger
          className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2"
        >
          {BRANCHES.map((branch) => (
            <div
              key={branch.name}
              className="rounded-2xl border border-border bg-surface p-6"
            >
              <p className="font-semibold text-foreground">{branch.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {branch.address}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {branch.phone && (
                  <a
                    href={`tel:${branch.phone.replace(/\s+/g, "")}`}
                    className="font-medium text-primary hover:text-primary-hover"
                  >
                    {branch.phone}
                  </a>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    branch.address,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-border underline-offset-2 hover:text-primary hover:decoration-primary"
                >
                  Get directions
                </a>
              </div>
            </div>
          ))}
        </ScrollReveal>
      </section>

      <ScrollReveal className="mt-20 rounded-3xl bg-surface-muted px-6 py-12 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Planning a custom cake?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Tell us your theme, size and date on WhatsApp and we&rsquo;ll design
          it and quote you a price.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappChatUrl(
              "Hi! I'd like to enquire about a custom-designed cake.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <WhatsappIcon className="h-4 w-4" />
            Enquire on WhatsApp
          </a>
          <Link
            href="/products"
            className="rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Browse the menu
          </Link>
        </div>
      </ScrollReveal>
    </div>
  );
}
