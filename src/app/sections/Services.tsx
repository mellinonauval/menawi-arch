"use client";

import { useEffect, useRef, useState } from "react";
import { services } from "@/constant";
import { createModel } from "@/lib/model";

const N = services.length;

export default function Services() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const model = canvas.current && createModel(canvas.current);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let shown = -1;
    let turn = 0;
    let aim = 0;

    const target = () => {
      const r = track.current!.getBoundingClientRect();
      const vh = innerHeight;
      // 0 = empty site, 1..5 = one stage per service
      if (r.top > 0) return Math.max(0, 1 - r.top / (vh * 0.75));
      return 1 + Math.min(1, -r.top / (r.height - vh)) * (N - 1);
    };
    const frame = () => {
      raf = 0;
      const t = target();
      if (shown < 0 || still) shown = still ? Math.round(t) : t;
      shown += (t - shown) * 0.12;
      turn += (aim - turn) * 0.08;
      model?.draw(shown, turn, innerWidth >= 768 ? 0.3 : 0);
      setActive(Math.min(N - 1, Math.max(0, Math.round(t) - 1)));
      if (Math.abs(t - shown) > 0.0008 || Math.abs(aim - turn) > 0.0008) wake();
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      const r = track.current!.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) wake();
    };
    const onMove = (e: PointerEvent) => {
      if (still || e.pointerType !== "mouse") return;
      aim = (e.clientX / innerWidth - 0.5) * 0.35;
      onScroll();
    };
    const ro = new ResizeObserver(wake);
    if (canvas.current) ro.observe(canvas.current);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    wake();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      model?.dispose();
    };
  }, []);

  const go = (i: number) => {
    const el = track.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (i / (N - 1)) * (el.offsetHeight - innerHeight) });
  };

  return (
    <section id="services" data-nav="paper" ref={track} className="relative h-[560svh]" aria-label="Services">
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Architectural model of a courtyard house that changes with each service"
          className="absolute inset-x-0 top-0 h-[58%] w-full md:h-full"
        />
        <ol className="absolute inset-x-0 bottom-0 px-(--gutter) pb-[clamp(1.5rem,3.2vw,3.5rem)] md:right-auto md:w-[31rem]">
          {services.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => go(i)}
                aria-current={i === active ? "step" : undefined}
                className={`py-1 text-left text-[clamp(1.4rem,2.1vw,2.3rem)] leading-tight tracking-[-0.036em] transition-colors md:py-1.5 ${
                  i === active ? "text-ink" : "text-graphite hover:text-ink"
                }`}
              >
                {s.name}
              </button>
              <div
                className="grid transition-[grid-template-rows,opacity] duration-500"
                style={{ gridTemplateRows: i === active ? "1fr" : "0fr", opacity: i === active ? 1 : 0 }}
              >
                <p className="max-w-[46ch] overflow-hidden md:max-w-[36ch]">
                  <span className="block pb-4">{s.description}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
