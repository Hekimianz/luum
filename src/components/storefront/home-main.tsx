"use client";

import { inView } from "motion";
import { useEffect, useRef, type ReactNode } from "react";

export function HomeMain({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const container = main.current;
    if (!container || !("IntersectionObserver" in window)) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = container.querySelectorAll("[data-reveal]");

    // Motion stops observing each element after its first entry.
    return inView(targets, (element) => {
      if (reduced.matches || element.matches(":focus-within")) return;

      element.classList.add("home-enter");
      const clear = () => {
        element.classList.remove("home-enter");
        element.removeEventListener("animationend", clear);
        element.removeEventListener("animationcancel", clear);
      };
      element.addEventListener("animationend", clear);
      element.addEventListener("animationcancel", clear);
    });
  }, []);

  return <main ref={main} className="store-width @container">{children}</main>;
}
