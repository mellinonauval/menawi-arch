"use client";

import { useState } from "react";
import { studio } from "@/constant";

const kinds = ["a new house", "an interior", "an extension", "a heritage repair", "a shop or office"];

export default function Contact() {
  const [kind, setKind] = useState(kinds[0]);
  const [place, setPlace] = useState("");
  const [area, setArea] = useState("");

  const write = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `Hello Menawi Art,\n\nI'm planning ${kind} in ${place.trim()}, around ${area} m².\n\n`;
    location.href = `mailto:${studio.email}?subject=${encodeURIComponent(
      `Project: ${kind} in ${place.trim()}`,
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section
      id="contact"
      data-nav="night"
      className="grid-page gap-y-10 bg-night pt-[clamp(8rem,26vh,17rem)] pb-[clamp(8rem,26vh,18rem)] text-white"
    >
      <h2 className="col-span-10 max-w-[30ch] md:col-span-3">
        Tell us what you have in mind. Fill in the sentence and we will reply to your email.
      </h2>
      <form onSubmit={write} className="col-span-12 md:col-span-8 md:col-start-5">
        <p className="text-[clamp(2.2rem,5vw,6rem)] leading-[1.16] tracking-[-0.046em]">
          I&rsquo;m planning{" "}
          <select
            suppressHydrationWarning
            className="blank"
            aria-label="Type of project"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>{" "}
          in{" "}
          <span className="whitespace-nowrap">
          <input
            suppressHydrationWarning
            className="blank min-w-[4ch]"
            aria-label="City or town"
            placeholder="your city"
            autoComplete="address-level2"
            required
            size={9}
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          />,
          </span>{" "}
          around{" "}
          <span className="whitespace-nowrap">
            <input
              suppressHydrationWarning
              className="blank min-w-[2ch]"
              aria-label="Floor area in square metres"
              placeholder="120"
              inputMode="numeric"
              pattern="[0-9]+"
              title="Numbers only, for example 120"
              required
              size={4}
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />{" "}
            m².
          </span>
        </p>
        <button type="submit" suppressHydrationWarning className="link mt-14 text-xl">
          Write the email
        </button>
      </form>
    </section>
  );
}
