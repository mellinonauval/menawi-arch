import LineStage from "@/components/LineStage";
import { projects } from "@/constant";

function Words({ copy = false }: { copy?: boolean }) {
  const Title = copy ? "p" : "h1";
  return (
    <Title className="title absolute inset-x-0 bottom-0 px-(--gutter) pb-[clamp(1.5rem,3.2vw,3.5rem)] max-md:text-[14.5vw] md:text-[7.4vw]">
      Every space
      <br />
      begins as <br className="md:hidden" />
      one line.
    </Title>
  );
}

export default function Hero() {
  const { image, drawing, alt } = projects[0];
  return <LineStage image={image} drawing={drawing} alt={alt} ink={<Words />} white={<Words copy />} />;
}
