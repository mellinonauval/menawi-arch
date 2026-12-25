"use client";

import { useEffect, useRef } from "react";

const RED = "235, 13, 13";
const LIFE = 420; // how long the ink stays, in ms

/**
 * The pointer is a red pen: a fine tip that leaves a tapering stroke, like the slash in the logo.
 * Over something clickable the tip opens into a ring. Mouse only; touch and reduced motion keep the system cursor.
 */
export default function PenCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const allowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !allowed.matches) return;

    const root = document.documentElement;
    let ink: { x: number; y: number; t: number }[] = [];
    let x = 0;
    let y = 0;
    let raf = 0;
    let before = 0;
    let inside = false;
    let down = false;
    let over: "none" | "link" | "text" = "none";
    let ring = 0; // 0 = tip, 1 = ring
    let show = 0;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    };

    const look = (el: Element | null) => {
      if (el?.closest("dialog, input:not(.line-input), textarea, select")) over = "text";
      else if (el?.closest("a, button:not(:disabled), label")) over = "link";
      else over = "none";
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(now - before, 50);
      before = now;
      const near = (from: number, to: number, ms: number) => {
        const v = to + (from - to) * Math.exp(-dt / ms);
        return Math.abs(v - to) < 0.004 ? to : v;
      };
      const wantRing = over === "link" ? (down ? 0.72 : 1) : 0;
      const wantShow = inside && over !== "text" ? 1 : 0;
      ring = near(ring, wantRing, 90);
      show = near(show, wantShow, 60);
      ink = ink.filter((p) => now - p.t < LIFE);

      ctx.clearRect(0, 0, innerWidth, innerHeight);

      // the stroke, thin where it began and full at the tip
      ctx.lineCap = "round";
      for (let i = 1; i < ink.length; i++) {
        const a = ink[i - 1];
        const b = ink[i];
        const c = ink[i + 1] ?? b;
        const k = 1 - (now - b.t) / LIFE;
        ctx.strokeStyle = `rgba(${RED}, ${Math.min(1, k * 1.6) * show})`;
        ctx.lineWidth = 0.3 + 2.5 * k * k;
        ctx.beginPath();
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.stroke();
      }

      if (show > 0) {
        ctx.fillStyle = `rgba(${RED}, ${show})`;
        ctx.beginPath();
        ctx.arc(x, y, (down ? 3 : 4) - 2 * ring, 0, Math.PI * 2);
        ctx.fill();
        if (ring > 0.02) {
          ctx.strokeStyle = `rgba(${RED}, ${show * Math.min(1, ring * 1.4)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, y, 4 + 18 * ring, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (ink.length || ring !== wantRing || show !== wantShow) wake();
    };
    const wake = () => {
      if (raf) return;
      before = Math.max(before, performance.now() - 16);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!inside) ink = [];
      root.classList.add("pen");
      inside = true;
      const now = performance.now();
      const path = e.getCoalescedEvents?.() ?? [];
      for (const p of path.length ? path : [e]) {
        const last = ink[ink.length - 1];
        if (!last || Math.hypot(p.clientX - last.x, p.clientY - last.y) > 2)
          ink.push({ x: p.clientX, y: p.clientY, t: now });
      }
      x = e.clientX;
      y = e.clientY;
      look(e.target as Element);
      wake();
    };
    const onLeave = () => {
      inside = false;
      wake();
    };
    const onPress = (e: PointerEvent) => {
      down = e.type === "pointerdown";
      wake();
    };
    // The page can move under a still pointer.
    const onScroll = () => {
      if (!inside) return;
      look(document.elementFromPoint(x, y));
      wake();
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onPress);
    addEventListener("pointerup", onPress);
    addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("pen");
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onPress);
      removeEventListener("pointerup", onPress);
      removeEventListener("scroll", onScroll);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 size-full" />;
}
