import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/api";
import { isBundledCategoryIcon } from "@/lib/category-icons";
import { BRANCHES, INSTAGRAM } from "@/lib/site-content";
import { InstagramFollowBand } from "@/components/storefront/InstagramFollowBand";
import { InstagramIcon } from "@/components/storefront/SocialIcons";
import { ScrollReveal } from "@/components/storefront/ScrollReveal";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The Bakers Inn — Faisalabad's original cake house, baking fresh cream cakes, bread, pastries and more since 1987.",
};

const STATS = [
  { value: "1987", label: "Established" },
  { value: "2", label: "Branches in Faisalabad" },
  { value: INSTAGRAM.followerCount, label: "Instagram community" },
  { value: "Daily", label: "Fresh bakes, never frozen" },
];

const REVALIDATE = { next: { revalidate: 300 } };

export default async function AboutPage() {
  const categories = await getCategories(REVALIDATE);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Hero */}
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          Est. 1987 &middot; Faisalabad
        </p>
        <h1 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Best cake in town. The original.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          That&rsquo;s not just a tagline — it&rsquo;s how The Bakers Inn has
          introduced itself on D-Ground since 1987, and it&rsquo;s still true
          today.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Browse the menu
          </Link>
          <a
            href={INSTAGRAM.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <InstagramIcon className="h-4 w-4" />
            {INSTAGRAM.handle}
          </a>
        </div>
      </section>

      {/* Stats */}
      <ScrollReveal
        stagger
        className="mt-16 grid grid-cols-2 gap-y-8 border-y border-border py-8 sm:grid-cols-4 sm:gap-x-4"
      >
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              {stat.value}
            </p>
            <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </p>
          </div>
        ))}
      </ScrollReveal>

      {/* Story */}
      <ScrollReveal className="mx-auto mt-20 grid max-w-4xl gap-6 sm:grid-cols-[minmax(0,10rem)_1fr] sm:gap-12">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Our story
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The Bakers Inn opened its doors on D-Ground in 1987, back when
            Faisalabad had far fewer bakeries to choose from. Almost four
            decades on, we&rsquo;re one of the city&rsquo;s oldest — and we
            still bake the same way we started: fresh, in-house, every day.
          </p>
          <p>
            What began as a single shop has grown to two branches across the
            city, but the goal hasn&rsquo;t changed — good bakery items at a
            fair price, for every occasion from a birthday to an evening cup of
            tea.
          </p>
          <p>
            Today, that same reputation carries over to a community of over{" "}
            {INSTAGRAM.followerCount} followers on Instagram, where regulars and
            first-time visitors alike share the cakes and bakes that keep them
            coming back.
          </p>
        </div>
      </ScrollReveal>

      {/* What we bake */}
      {categories.length > 0 && (
        <section className="mt-20">
          <h2 className="text-center font-display text-2xl font-bold text-foreground">
            What we bake
          </h2>
          <ScrollReveal
            stagger
            className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-5"
          >
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted transition-colors group-hover:bg-primary/10">
                  {category.icon_url && (
                    <Image
                      src={category.icon_url}
                      alt=""
                      width={28}
                      height={28}
                      unoptimized={isBundledCategoryIcon(category.icon_url)}
                      className="h-7 w-7 object-contain"
                    />
                  )}
                </div>
                <p className="font-semibold text-foreground group-hover:text-primary">
                  {category.name}
                </p>
              </Link>
            ))}
          </ScrollReveal>
        </section>
      )}

      {/* Visit us */}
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
              {branch.phone && (
                <a
                  href={`tel:${branch.phone.replace(/\s+/g, "")}`}
                  className="mt-2 inline-block text-sm font-medium text-primary hover:text-primary-hover"
                >
                  {branch.phone}
                </a>
              )}
            </div>
          ))}
        </ScrollReveal>
      </section>

      {/* Follow along */}
      <ScrollReveal className="mt-20">
        <InstagramFollowBand />
      </ScrollReveal>
    </div>
  );
}
