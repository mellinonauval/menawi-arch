import Link from "next/link";
import Logo from "@/components/Logo";
import { menu, studio } from "@/constant";

export default function Footer() {
  const direct = [
    ...(studio.email ? [{ name: studio.email, href: `mailto:${studio.email}` }] : []),
    ...(studio.instagram ? [{ name: "Instagram", href: studio.instagram }] : []),
    ...(studio.whatsapp ? [{ name: "WhatsApp", href: studio.whatsapp }] : []),
  ];
  return (
    <footer
      data-nav="night"
      className="grid-page items-end gap-y-12 bg-night pt-10 pb-[clamp(1.5rem,3.2vw,3.5rem)] text-white"
    >
      <Logo className="col-span-7 h-auto w-full max-w-[17rem] md:col-span-3" />
      <ul className="col-span-6 md:col-span-2 md:col-start-9">
        {menu.map((l) => (
          <li key={l.href}>
            <Link className="block w-fit py-1 hover:text-mist" href={l.href}>
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
      {direct.length > 0 && (
        <ul className="col-span-6 md:col-span-2">
          {direct.map((l) => (
            <li key={l.href}>
              <a className="block w-fit py-1 hover:text-mist" href={l.href}>
                {l.name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </footer>
  );
}
