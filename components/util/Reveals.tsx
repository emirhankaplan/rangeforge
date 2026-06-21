"use client";

import { useEffect } from "react";

/**
 * Global scroll-reveal engine — mounts once per page and adds `.in` to every
 * `.reveal` element as it enters the viewport, with a hard fallback so content
 * is never left invisible. Ports the engine from the Claude Design exports.
 */
export function Reveals({ stagger = true }: { stagger?: boolean }) {
  useEffect(() => {
    const reveals = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (stagger) {
      const stg =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue("--stagger"),
        ) || 50;
      reveals.forEach((el, i) => {
        el.style.transitionDelay = `${(i % 6) * stg}ms`;
      });
    }

    function check() {
      const vh = window.innerHeight || 800;
      for (const el of reveals) {
        if (el.classList.contains("in")) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add("in");
      }
    }

    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const t1 = setTimeout(check, 150);
    // safety net: never leave content hidden
    const t2 = setTimeout(() => reveals.forEach((el) => el.classList.add("in")), 1600);

    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [stagger]);

  return null;
}
