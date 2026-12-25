"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import RedLine from "@/components/RedLine";
import { projects, type Project } from "@/constant";

// The first project opens the page, so here it comes last.
const reel = [...projects.slice(1), projects[0]];
const N = reel.length;

function Words({ project, live = false }: { project: Project; live?: boolean }) {
  const Name = live ? "h3" : "p";
  return (
    <div className="absolute inset-x-0 bottom-0 pb-[clamp(1.5rem,3.2vw,3.5rem)]">
      <div className="grid-page items-end gap-y-5">
        <Name className="title col-span-12 md:col-span-8">{project.name}</Name>
        <div className="col-span-11 md:col-span-4 md:col-start-9">
          <p className="max-w-[40ch]">{project.description}</p>
          <p className="mt-5">
            {live ? (
              <Link className="link" href={`/portfolio/${project.id}`}>
                View {project.name}
              </Link>
            ) : (
              <span className="link">View {project.name}</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** One window. Each scroll turn draws the next project over the last one, then builds it. */
export default function Portofolio() {
  const track = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const drawn = [...el.querySelectorAll<HTMLElement>("[data-drawn]")];
    const built = [...el.querySelectorAll<HTMLElement>("[data-built]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      const u = clamp(-r.top / (r.height - innerHeight)) * (N - 1);
      const lean = (0.15 * innerHeight) / innerWidth;
      const at = (t: number) => `${(1 + lean - ease(clamp(t)) * (1 + 2 * lean)) * innerWidth}px`;
      for (let i = 1; i < N; i++) {
        const t = u - (i - 1);
        drawn[i - 1].style.setProperty("--x", at((t - 0.12) / 0.5));
        built[i - 1].style.setProperty("--x", at((t - 0.38) / 0.5));
        built[i - 1].style.setProperty("--z", String(1 - ease(clamp((t - 0.38) / 0.62))));
        const visible = t > 0.1 && t < 1.95;
        drawn[i - 1].style.visibility = built[i - 1].style.visibility = visible ? "visible" : "hidden";
      }
      // The bar would sit on two pages at once while the next one is being drawn.
      const f = u % 1;
      el.dataset.nav = f > 0.1 && f < 0.9 ? "none" : "photo";
      setActive(Math.min(N - 1, Math.floor(u + 0.35)));
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  const shade = (
    <>
      <div className="absolute inset-0 bg-linear-to-t from-night/85 via-night/30 via-40% to-transparent to-70%" />
      <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-night/55 to-transparent" />
    </>
  );

  return (
    <section
      id="portfolio"
      ref={track}
      data-nav="photo"
      aria-labelledby="portfolio-title"
      style={{ height: `${100 + (N - 1) * 150}svh` }}
      className="relative"
    >
      <h2 id="portfolio-title" className="sr-only">
        Portfolio
      </h2>
      <div className="sticky top-0 h-svh overflow-hidden bg-night">
        {reel.map((p, i) => (
          <div key={p.id} className="contents">
            {i > 0 && (
              <div data-drawn className="built invisible absolute inset-0 text-ink" aria-hidden="true">
                <Image src={p.drawing} alt="" fill sizes="100vw" className="object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-paper from-6% via-paper/65 via-28% to-transparent to-52%" />
                <Words project={p} />
              </div>
            )}
            <div
              {...(i > 0 ? { "data-built": true } : {})}
              className={`absolute inset-0 text-white ${i > 0 ? "invisible" : ""}`}
              inert={i !== active}
            >
              <div className={`reel-photo absolute inset-0 ${i > 0 ? "built" : ""}`}>
                <Image src={p.image} alt={p.alt} fill sizes="100vw" className="object-cover" />
                {shade}
                <Words project={p} live />
              </div>
              {i > 0 && <RedLine />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
