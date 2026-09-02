import { FACEBOOK_URL, INSTAGRAM } from "@/lib/site-content";
import { FacebookIcon, InstagramIcon } from "@/components/storefront/SocialIcons";

export function InstagramFollowBand() {
  return (
    <section className="rounded-3xl bg-surface-muted px-6 py-14 text-center sm:py-16">
      <InstagramIcon className="mx-auto h-8 w-8 text-accent" />
      <blockquote className="mx-auto mt-5 max-w-lg font-display text-xl font-semibold text-foreground sm:text-2xl">
        &ldquo;{INSTAGRAM.bioQuote}&rdquo;
      </blockquote>
      <p className="mt-3 text-sm text-muted-foreground">
        {INSTAGRAM.handle} &middot; {INSTAGRAM.followerCount} followers
      </p>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        New flavours, fresh batches, and behind-the-scenes from the kitchen —
        follow along for the full picture.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <a
          href={INSTAGRAM.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <InstagramIcon className="h-4 w-4" />
          Instagram
        </a>
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <FacebookIcon className="h-4 w-4" />
          Facebook
        </a>
      </div>
    </section>
  );
}
