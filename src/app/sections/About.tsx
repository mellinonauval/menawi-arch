import Image from "next/image";
import { projects } from "@/constant";

export default function About() {
  return (
    <section
      id="about"
      data-nav="paper"
      className="grid-page gap-y-16 pt-[clamp(6rem,20vh,15rem)] pb-[clamp(7rem,24vh,17rem)]"
    >
      <p className="lead col-span-12 md:col-span-8 md:col-start-5">
        Menawi Art designs interiors, exteriors and whole buildings. We draw a place until its function, its
        beauty and the people who will live there agree. Only then do we build.
      </p>
      <div className="relative col-span-7 aspect-[4/5] overflow-hidden md:col-span-4 md:mt-[8vh]">
        <Image
          src={projects[0].image}
          alt={projects[0].details[0].alt}
          fill
          sizes="(min-width: 768px) 60vw, 130vw"
          className="object-cover object-[9%_50%]"
        />
      </div>
      <p className="col-span-10 max-w-[44ch] self-end md:col-span-4 md:col-start-9">
        The same hands stay with a project from the first sketch to the last check on site, so what gets built
        is still what was drawn.
      </p>
    </section>
  );
}
