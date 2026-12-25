import LineStage from "@/components/LineStage";
import { projects } from "@/constant";

function Words({ copy = false }: { copy?: boolean }) {
  const Name = copy ? "p" : "h1";
  return (
    <>
      <div className="grid-page absolute inset-x-0 top-0 pt-28 md:pt-6">
        <p className="col-span-7 max-w-[14ch] text-xl leading-tight tracking-[-0.025em] md:col-span-3 md:col-start-4">
          Every space begins as one line.
        </p>
      </div>
      <Name className="wordmark absolute inset-x-0 bottom-0 px-(--gutter) pb-[clamp(1.5rem,3.2vw,3.5rem)]">
        Menawi <span className="max-md:block">Art</span>
      </Name>
    </>
  );
}

export default function Hero() {
  const { image, drawing, alt } = projects[0];
  return <LineStage image={image} drawing={drawing} alt={alt} ink={<Words />} white={<Words copy />} />;
}
