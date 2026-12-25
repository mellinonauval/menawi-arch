import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import LineStage from "@/components/LineStage";
import { projects, type Project } from "@/constant";
import Navbar from "../../sections/Navbar";
import Footer from "../../sections/Footer";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((q) => q.id === slug);
  return { title: p?.name, description: p?.description };
}

function Close({ project, at, className }: { project: Project; at: 0 | 1; className: string }) {
  const d = project.details[at];
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={project.image}
        alt={d.alt}
        fill
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: `${d.x}% ${d.y}%`, scale: d.zoom, transformOrigin: `${d.x}% ${d.y}%` }}
      />
    </div>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.id === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];

  const words = (copy: boolean) => {
    const Name = copy ? "p" : "h1";
    return (
      <div className="absolute inset-x-0 bottom-0 px-(--gutter) pb-[clamp(1.5rem,3.2vw,3.5rem)]">
        <Name className="title md:text-[11vw]">{p.name}</Name>
      </div>
    );
  };

  return (
    <>
      <Navbar />
      <main>
        <LineStage key={p.id} image={p.image} drawing={p.drawing} alt={p.alt} ink={words(false)} white={words(true)} />

        <section
          data-nav="paper"
          className="grid-page gap-y-12 pt-[clamp(6rem,20vh,14rem)] pb-[clamp(6rem,20vh,14rem)]"
        >
          <dl className="col-span-12 grid grid-cols-2 content-start gap-x-4 gap-y-1 md:col-span-3">
            <dt className="text-graphite">Type</dt>
            <dd>{p.category}</dd>
            <dt className="text-graphite">Work</dt>
            <dd>{p.discipline}</dd>
          </dl>
          <p className="lead col-span-12 md:col-span-8 md:col-start-5">{p.description}</p>

          <Close project={p} at={0} className="col-span-9 mt-[8vh] aspect-[4/5] md:col-span-4" />
          <Close
            project={p}
            at={1}
            className="col-span-12 aspect-[3/2] md:col-span-7 md:col-start-6 md:mt-[8vh] md:self-end"
          />
        </section>

        <Link
          href={`/portfolio/${next.id}`}
          data-nav="photo"
          className="group relative block h-[72svh] overflow-hidden text-white"
        >
          <Image
            src={next.image}
            alt=""
            fill
            sizes="100vw"
            className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute inset-0 bg-linear-to-t from-night/80 to-night/10" />
          <span className="absolute inset-x-0 bottom-0 px-(--gutter) pb-[clamp(1.5rem,3.2vw,3.5rem)]">
            <span className="mb-3 block">Next project</span>
            <span className="title block">{next.name}</span>
          </span>
        </Link>
      </main>
      <Footer />
    </>
  );
}
