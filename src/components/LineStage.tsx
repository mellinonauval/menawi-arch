"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import RedLine from "./RedLine";

/** Where the line rests, as a share of the window. The preloader ends on the same spot. */
export const REST = 0.46;

/**
 * A full window holding one place twice: drawn on the left of the red line, built on the right.
 * `ink` is the text over the drawing, `white` the same text over the photo.
 */
export default function LineStage({
  image,
  drawing,
  alt,
  ink,
  white,
}: {
  image: string;
  drawing: string;
  alt: string;
  ink: ReactNode;
  white: ReactNode;
}) {
  const range = useRef<HTMLInputElement>(null);
  const line = useRef({ x: REST });
  const busy = useRef(true);

  // The header reads --x too, so it changes colour where the line crosses it.
  const paint = useCallback(() => {
    document.documentElement.style.setProperty("--x", `${line.current.x * innerWidth}px`);
    if (range.current) range.current.value = String(Math.round(line.current.x * 100));
  }, []);
  const moveTo = useCallback(
    (x: number, duration: number) =>
      gsap.to(line.current, { x, duration, ease: "power3.out", overwrite: true, onUpdate: paint }),
    [paint],
  );

  useEffect(() => {
    const l = line.current;
    const ready = () => void (busy.current = false);
    if (document.documentElement.classList.contains("loading")) {
      // The preloader draws the line itself and opens onto it, so it has to be in place already.
      paint();
      addEventListener("menawi:open", ready, { once: true });
    } else if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint();
      busy.current = false;
    } else {
      // Opens as a drawing only. Then the line crosses it and the building stands behind.
      l.x = 1.3;
      paint();
      gsap.to(l, {
        x: REST,
        duration: 2.6,
        delay: 0.6,
        ease: "expo.inOut",
        onUpdate: paint,
        onComplete: ready,
      });
    }
    addEventListener("resize", paint);
    return () => {
      removeEventListener("resize", paint);
      removeEventListener("menawi:open", ready);
      gsap.killTweensOf(l);
    };
  }, [paint]);

  const follow = (e: React.PointerEvent) => {
    if (!busy.current) moveTo(gsap.utils.clamp(0.03, 0.97, e.clientX / innerWidth), 1.1);
  };

  return (
    <section
      id="top"
      data-nav="split"
      className="stage relative h-svh min-h-[34rem] overflow-hidden"
      onPointerMove={follow}
      onPointerDown={follow}
      onPointerLeave={(e) => {
        if (!busy.current && e.pointerType === "mouse") moveTo(REST, 1.8);
      }}
    >
      <Image src={drawing} alt="" fill sizes="100vw" priority draggable={false} className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-paper from-4% via-paper/55 via-26% to-transparent to-50%" />
      <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-paper to-transparent" />
      <div className="text-ink">{ink}</div>

      <div className="built pointer-events-none absolute inset-0 text-white">
        <Image src={image} alt={alt} fill sizes="100vw" priority draggable={false} className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-night/75 via-night/20 via-40% to-transparent to-65%" />
        <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-night/60 to-transparent" />
        <div aria-hidden="true">{white}</div>
      </div>

      <RedLine />
      <input
        ref={range}
        suppressHydrationWarning
        className="line-input"
        type="range"
        min={0}
        max={100}
        defaultValue={REST * 100}
        aria-label="Move the line between the drawing and the finished building"
        onChange={(e) => !busy.current && moveTo(Number(e.target.value) / 100, 0.2)}
      />
    </section>
  );
}
