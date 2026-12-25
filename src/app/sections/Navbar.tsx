"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import Logo from "@/components/Logo";
import { menu } from "@/constant";

function Bars({ close = false }: { close?: boolean }) {
  const bar = "absolute left-1/2 top-1/2 h-px w-8 -translate-x-1/2 bg-current";
  return (
    <span className="relative block size-11" aria-hidden="true">
      <span className={`${bar} ${close ? "rotate-45" : "-translate-y-[5px]"}`} />
      <span className={`${bar} ${close ? "-rotate-45" : "translate-y-[4px]"}`} />
    </span>
  );
}

/** Logo with the studio's name beside it. The first line shares its baseline with the menu. */
function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-start gap-4 ${className}`}>
      <Logo className="h-14 w-auto shrink-0" />
      <span className="pt-1 leading-[1.3]">
        <span className="block font-semibold">Menawi Art</span>
        <span className="block">Architecture studio</span>
      </span>
    </span>
  );
}

const spots = ["col-start-9", "col-start-10", "col-start-11", "col-start-12"];

/** The bar itself. The white copy over the photo is the same markup without the links. */
function Bar({ copy = false, onMenu }: { copy?: boolean; onMenu?: () => void }) {
  return (
    <div className="grid-page items-start py-5">
      {copy ? (
        <Brand className="col-span-9 md:col-span-5" />
      ) : (
        <Link href="/#top" aria-label="Menawi Art, home" className="col-span-9 w-fit md:col-span-5">
          <Brand />
        </Link>
      )}
      {menu.map((m, i) => (
        <span key={m.href} className={`row-start-1 max-lg:hidden ${spots[i]}`}>
          {copy ? (
            <span className="block py-1">{m.name}</span>
          ) : (
            <Link href={m.href} className="block w-fit py-1 underline-offset-4 hover:underline">
              {m.name}
            </Link>
          )}
        </span>
      ))}
      <span className="col-span-3 col-start-10 justify-self-end lg:hidden">
        {copy ? (
          <Bars />
        ) : (
          <button type="button" suppressHydrationWarning onClick={onMenu} aria-label="Open menu" aria-haspopup="dialog">
            <Bars />
          </button>
        )}
      </span>
    </div>
  );
}

type Under = "split" | "paper" | "photo" | "night" | "none";
const look: Record<Under, string> = {
  split: "text-ink",
  paper: "bg-paper text-ink",
  photo: "text-white",
  night: "bg-night text-white",
  none: "text-white",
};

export default function Navbar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ under: Under; hidden: boolean }>({ under: "split", hidden: false });

  useEffect(() => {
    let last = scrollY;
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = scrollY;
      let under: Under = "split";
      document.querySelectorAll<HTMLElement>("[data-nav]").forEach((s) => {
        if (s.getBoundingClientRect().top < 48) under = s.dataset.nav as Under;
      });
      const move = y - last;
      last = y;
      setState((s) => {
        const hidden = y < 80 ? false : under === "split" || under === "none" || move > 2 ? true : move < -2 ? false : s.hidden;
        return s.under === under && s.hidden === hidden ? s : { under, hidden };
      });
    };
    const onScroll = () => {
      document.documentElement.style.setProperty("--sy", `${scrollY}px`);
      // One frame later, once the sections have said what they are showing.
      if (!raf) raf = requestAnimationFrame(() => (raf = requestAnimationFrame(read)));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  const slide = (to: number, done?: () => void) =>
    gsap.to(dialog.current, {
      "--m": to,
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.9,
      ease: "expo.inOut",
      overwrite: true,
      onComplete: done,
    });
  const open = () => {
    dialog.current?.showModal();
    slide(110);
  };
  const close = () => slide(-60, () => dialog.current?.close());

  const { under, hidden } = state;

  return (
    <>
      <header className={`site-header fixed inset-x-0 top-0 z-40 ${look[under]}`} data-hidden={hidden}>
        <Bar onMenu={open} />
      </header>
      {under === "split" && !hidden && (
        <div className="header-white pointer-events-none fixed inset-0 z-40 text-white" aria-hidden="true">
          <Bar copy />
        </div>
      )}

      <dialog
        ref={dialog}
        className="menu m-0 bg-night p-0 text-white"
        aria-label="Menu"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="grid-page items-start py-5">
            <Brand className="col-span-9" />
            <button
              type="button"
              suppressHydrationWarning
              className="col-span-3 justify-self-end"
              onClick={close}
              aria-label="Close menu"
            >
              <Bars close />
            </button>
          </div>
          <ul className="title mt-auto px-(--gutter) pb-8">
            {menu.map((m) => (
              <li key={m.href}>
                <Link className="block w-fit py-1" href={m.href} onClick={close}>
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
