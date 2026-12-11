"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mirrors the static site's IntersectionObserver-based .reveal behavior:
 * fades an element in once it scrolls into view, and skips the animation
 * entirely for prefers-reduced-motion or browsers without IntersectionObserver.
 *
 * Returns a [ref, className] tuple (destructure at the call site) rather than
 * an object — reading fields off a stored ref-bearing object later in JSX
 * trips the react-hooks/refs rule, which conservatively treats any property
 * access on such an object as an in-render ref read.
 */
export function useReveal<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      // Server-rendered state must start non-visible to avoid a hydration
      // mismatch, so flipping it here (post-mount, client-only) is required
      // rather than optional — this isn't the "avoid setState-in-effect" case
      // the rule guards against.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible ? "reveal is-visible" : "reveal"] as const;
}
