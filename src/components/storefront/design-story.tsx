import Image from "next/image";
import type { Design } from "@/features/catalog/catalog";
import type { GalleryPhoto } from "./editorial-photos";
import { OrganicDot } from "./organic-dot";

const headlines: Record<string, React.ReactNode> = {
  Espiral: <>El giro de <em className="block">una roseta</em></>,
  Pliegues: <>El borde de <em className="block">una flor</em></>,
  Anillos: <>Ondas <em className="block">en el agua</em></>,
};

export function DesignStory({ design, photos }: { design: Design; photos: GalleryPhoto[] }) {
  const [texture, room] = photos;
  const cover = design.options[0];
  if (!cover || !room || !texture) return null;

  return (
    <section id="diseno" tabIndex={-1} aria-labelledby="story-title"
      className="relative isolate -mx-[5cqw] mt-12 grid items-center gap-8 bg-forest bg-[url('/luum-paper.svg')] px-[6cqw] pt-11 text-ivory outline-none md:mt-[6cqw] md:grid-cols-[40%_50%] md:justify-between md:gap-0 md:pt-[4cqw]">
      <div data-reveal="rise" className="md:pb-[4cqw]">
        <h2 id="story-title" className="font-serif text-[clamp(3.2rem,14cqw,6rem)] leading-[0.94] tracking-[-0.04em] md:text-[6.1cqw]">
          {headlines[design.id] ?? design.title}
        </h2>
        <p className="mt-6 max-w-[40ch] text-[clamp(1rem,1.2cqw,1.65rem)] leading-relaxed text-pretty md:mt-[2.3cqw]">
          {design.note}
        </p>
        <p className="mt-6 flex items-center gap-3 text-sm md:mt-[3cqw] lg:text-base [&_svg]:size-4 [&_svg]:stroke-ivory/70">
          <span className="mr-1 h-px w-10 bg-ivory/55" aria-hidden />
          <OrganicDot tone={cover.tone} /> {design.title} en {cover.tone.name}
        </p>
      </div>
      <div className="relative ml-auto self-end aspect-square w-[88%] md:w-full">
        <div className="absolute inset-0 overflow-hidden rounded-t-[48%_46%]">
          <Image src={room.image} fill unoptimized sizes="(min-width: 768px) 44vw, 78vw" className="object-cover" data-reveal="image" alt={room.alt} />
        </div>
        <div data-reveal="rise" className="absolute bottom-[6%] -left-[14%] aspect-square w-[38%] overflow-hidden rounded-full border-[1.1cqw] border-forest md:border-[0.7cqw]">
          <Image src={texture.image} fill unoptimized sizes="(min-width: 768px) 17vw, 30vw" className="object-cover" alt={texture.alt} />
        </div>
      </div>
    </section>
  );
}
