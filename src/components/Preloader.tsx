"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Mark from "./Mark";
import { REST } from "./LineStage";

// The ends of the red slash inside the logo, in the drawing's own units.
const TOP = [373, -1];
const FOOT = [289, 213];

/** Resolves once the hero can be shown whole: its drawing, its photo and the typeface. */
function heroReady() {
  const images = [...document.querySelectorAll<HTMLImageElement>(".stage img")].map(async (img) => {
    if (!img.complete)
      await new Promise((done) => {
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });
    await img.decode().catch(() => {});
  });
  const patience = new Promise((done) => setTimeout(done, 7000));
  return Promise.race([Promise.all([...images, document.fonts.ready]), patience]);
}

/**
 * The logo is drawn on blank paper, red line first. When the hero has loaded, that red line grows
 * until it is the line of the hero, and the paper parts along it.
 * Shown only while <html> has the class "loading" (set in layout.tsx).
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const stroke = useRef<SVGPathElement>(null);

  useEffect(() => {
    const page = document.documentElement;
    const el = root.current!;
    if (!page.classList.contains("loading")) return;
    let alive = true;

    const svg = el.querySelector<SVGSVGElement>(".mark")!;
    const pen = { p: 0 };
    const draw = () => svg.style.setProperty("--p", String(pen.p));
    draw();

    const finish = () => {
      history.scrollRestoration = "auto";
      page.classList.remove("loading");
      dispatchEvent(new Event("menawi:open"));
    };

    const ctx = gsap.context(() => {});
    const leave = () => {
      const m = svg.getScreenCTM()!;
      const on = ([x, y]: number[]) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });
      const a = on(TOP);
      const b = on(FOOT);
      const h = el.offsetHeight;
      const lean = h * 0.13;
      const x = REST * innerWidth;
      const line = { ax: a.x, ay: a.y, bx: b.x, by: b.y, w: 8 * m.a };
      const ink = () => {
        const { ax, ay, bx, by, w } = line;
        const l = Math.hypot(bx - ax, by - ay);
        const nx = ((by - ay) / l) * (w / 2);
        const ny = (-(bx - ax) / l) * (w / 2);
        const cx = (ax + bx) / 2;
        const cy = (ay + by) / 2;
        stroke.current!.setAttribute(
          "d",
          `M${ax} ${ay}Q${cx + nx * 1.6} ${cy + ny * 1.6} ${bx + nx * 0.7} ${by + ny * 0.7}L${bx - nx * 0.7} ${by - ny * 0.7}Q${cx - nx * 1.6} ${cy - ny * 1.6} ${ax} ${ay}Z`,
        );
      };
      ink();
      ctx.add(() => {
        gsap
          .timeline({ onComplete: finish })
          .set(stroke.current, { opacity: 1 })
          .set(el.querySelector(".mark-slash"), { opacity: 0 })
          .to(el.querySelectorAll(".mark-ink, .mark-rules"), { opacity: 0, duration: 0.45, ease: "power2.out" }, 0)
          .to(
            line,
            { ax: x + lean, ay: 0, bx: x - lean, by: h, w: 3.5, duration: 1.05, ease: "expo.inOut", onUpdate: ink },
            0.05,
          )
          .to(el, { "--d": `${innerWidth * 0.6 + lean * 2}px`, duration: 1.25, ease: "expo.inOut" }, 0.72);
      });
    };

    const draws = (p: number, duration: number, ease: string) =>
      new Promise<void>((done) =>
        ctx.add(() => void gsap.to(pen, { p, duration, ease, onUpdate: draw, onComplete: done })),
      );
    (async () => {
      const ready = heroReady();
      await draws(0.8, 1.45, "power1.inOut");
      await ready;
      if (!alive) return;
      await draws(1, 0.45, "power1.out");
      if (alive) leave();
    })();

    return () => {
      alive = false;
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={root}
      className="preloader text-ink"
      style={{ "--px": `${REST * 100}vw`, "--d": "0px" } as React.CSSProperties}
    >
      <div className="preloader-sheet" />
      <div className="preloader-sheet" />
      <p className="sr-only" role="status">
        Loading Menawi Art
      </p>
      <div className="absolute inset-0 grid place-items-center overflow-hidden" aria-hidden="true">
        <Mark still className="h-auto w-[min(56vw,20rem)]" />
      </div>
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        <path ref={stroke} fill="#eb0d0d" opacity={0} />
      </svg>
    </div>
  );
}
