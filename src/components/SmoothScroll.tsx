"use client";

import { useEffect } from "react";

/** Gives a stepped mouse wheel some weight. Touch, keyboard and links keep native scrolling. */
export default function SmoothScroll() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let target = 0;
    let at = 0;
    let raf = 0;
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const step = () => {
      // Something else moved the page (a link, the keyboard, the scrollbar): let it.
      if (Math.abs(scrollY - at) > 3) return stop();
      at += (target - at) * 0.115;
      if (Math.abs(target - at) < 0.5) at = target;
      scrollTo({ top: at, behavior: "instant" });
      raf = at === target ? 0 : requestAnimationFrame(step);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) at = target = scrollY;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      const max = document.documentElement.scrollHeight - innerHeight;
      target = Math.min(max, Math.max(0, target + e.deltaY * unit));
      if (!raf) raf = requestAnimationFrame(step);
    };
    addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stop();
      removeEventListener("wheel", onWheel);
    };
  }, []);
  return null;
}
