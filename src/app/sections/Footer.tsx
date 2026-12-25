import Link from "next/link";
import Mark from "@/components/Mark";
import { menu, projects, studio } from "@/constant";

type Item = { name: string; href: string };

function List({ items, className }: { items: Item[]; className: string }) {
  return (
    <ul className={className}>
      {items.map((l) => (
        <li key={l.href}>
          <Link className="block w-fit py-1 underline-offset-4 hover:underline" href={l.href}>
            {l.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The page began with one line. Here that line comes back and the rest of the logo is drawn around it. */
export default function Footer() {
  const direct = [
    ...(studio.email ? [{ name: studio.email, href: `mailto:${studio.email}` }] : []),
    ...(studio.instagram ? [{ name: "Instagram", href: studio.instagram }] : []),
    ...(studio.whatsapp ? [{ name: "WhatsApp", href: studio.whatsapp }] : []),
  ];
  return (
    <footer
      data-nav="paper"
      className="relative flex min-h-svh flex-col overflow-hidden pt-[clamp(3rem,9vh,7rem)] pb-[clamp(1.5rem,2.4vw,2.75rem)]"
    >
      <div className="grid-page relative z-10 gap-y-10">
        <p className="lead col-span-12 md:col-span-5">
          Menawi Art,
          <br />
          architecture studio.
        </p>
        <List items={menu} className="col-span-6 md:col-span-2 md:col-start-7" />
        <List
          items={projects.map((p) => ({ name: p.name, href: `/portfolio/${p.id}` }))}
          className="col-span-6 md:col-span-2"
        />
        {direct.length > 0 && <List items={direct} className="col-span-12 md:col-span-2" />}
      </div>

      <div className="grid-page mt-auto items-end gap-y-8 pt-[clamp(4rem,12vh,9rem)]">
        <p className="relative z-10 col-span-12 flex justify-between gap-8 max-md:order-2 md:col-span-3 md:block">
          <span className="block">© 2026 Menawi Art</span>
          <a className="link mt-3 inline-block max-md:mt-0" href="#top">
            Back to the first line
          </a>
        </p>
        <Mark className="col-span-12 h-auto w-full md:col-span-8 md:col-start-5 md:max-h-[80svh]" />
      </div>
    </footer>
  );
}
