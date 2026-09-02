"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export function PageTransition({ children }: { children: ReactNode }) {
  const sweepRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (prefersReducedMotion()) {
      gsap.set(contentRef.current, { opacity: 1, y: 0 });
      gsap.set(sweepRef.current, { autoAlpha: 0 });
      return;
    }

    const tl = gsap.timeline();
    tl.set(contentRef.current, { opacity: 0, y: 14 })
      .fromTo(
        sweepRef.current,
        { scaleX: 0, autoAlpha: 1 },
        {
          scaleX: 1,
          duration: 0.35,
          ease: "power2.out",
          transformOrigin: "left",
        },
      )
      .to(sweepRef.current, { autoAlpha: 0, duration: 0.2 }, "-=0.05")
      .to(
        contentRef.current,
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
        "-=0.3",
      );
  }, []);

  return (
    <>
      <div
        ref={sweepRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 h-1 w-full bg-gradient-to-r from-primary via-accent to-primary"
        style={{ visibility: "hidden" }}
      />
      <div ref={contentRef}>{children}</div>
    </>
  );
}
