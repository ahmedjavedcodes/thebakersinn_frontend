"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { isBundledCategoryIcon } from "@/lib/category-icons";
import type { CategoryRead } from "@/types/api";

interface CategoryNavProps {
  categories: CategoryRead[];
}

export function CategoryNav({ categories }: CategoryNavProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(
    categories[0]?.slug ?? null
  );
  const navRef = useRef<HTMLElement>(null);
  // While a click-triggered scroll is in flight, ignore the IntersectionObserver
  // so the pill the user tapped doesn't flicker to a different one mid-scroll.
  const isClickScrolling = useRef(false);

  // Keep --header-offset (this nav's sticky `top`) and --sticky-offset
  // (section scroll-margin-top) in sync with the real, current height of the
  // sticky header and this nav, so nothing ever ends up hidden underneath
  // them, however tall they render at a given breakpoint or menu state.
  useEffect(() => {
    const header = document.querySelector("header");
    const nav = navRef.current;
    if (!header || !nav) return;

    const updateOffsets = () => {
      const headerHeight = header.getBoundingClientRect().height;
      const navHeight = nav.getBoundingClientRect().height;
      document.documentElement.style.setProperty("--header-offset", `${headerHeight}px`);
      document.documentElement.style.setProperty(
        "--sticky-offset",
        `${headerHeight + navHeight + 16}px`
      );
    };

    updateOffsets();
    const observer = new ResizeObserver(updateOffsets);
    observer.observe(header);
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(category.slug))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isClickScrolling.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveSlug(visible[0].target.id);
        }
      },
      // A thin band near the vertical center of the viewport, below the sticky
      // header/nav — whichever section crosses it first is "active".
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [categories]);

  // Keep the active pill scrolled into view within the horizontally-scrolling strip.
  useEffect(() => {
    if (!activeSlug || !navRef.current) return;
    const activeButton = navRef.current.querySelector<HTMLElement>(
      `[data-slug="${activeSlug}"]`
    );
    activeButton?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeSlug]);

  function handleClick(slug: string) {
    const section = document.getElementById(slug);
    if (!section) return;
    isClickScrolling.current = true;
    setActiveSlug(slug);
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      isClickScrolling.current = false;
    }, 700);
  }

  if (categories.length === 0) return null;

  return (
    <nav
      ref={navRef}
      aria-label="Category shortcuts"
      className="sticky z-10 -mx-4 mb-8 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6"
      style={{ top: "var(--header-offset, 0px)" }}
    >
      <div className="flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => {
          const isActive = category.slug === activeSlug;
          return (
            <button
              key={category.id}
              type="button"
              data-slug={category.slug}
              onClick={() => handleClick(category.slug)}
              aria-current={isActive ? "true" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-foreground hover:border-primary/50 hover:text-primary"
              }`}
            >
              {category.icon_url && (
                <Image
                  src={category.icon_url}
                  alt=""
                  width={20}
                  height={20}
                  unoptimized={isBundledCategoryIcon(category.icon_url)}
                  className="h-5 w-5 rounded-full object-cover"
                />
              )}
              {category.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
