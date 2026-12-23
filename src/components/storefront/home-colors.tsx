"use client";

import { useInView } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { filament } from "@/features/catalog/materials";
import { Arrow } from "./illustrations";
import { OrganicDot } from "./organic-dot";
import { toneStudy } from "./studies";
import beige from "./images/tones/palette-beige.webp";
import brown from "./images/tones/palette-earth-brown.webp";
import navy from "./images/tones/palette-navy-blue.webp";
import black from "./images/tones/palette-black.webp";

const palettePhotos = { beige, "earth-brown": brown, "navy-blue": navy, black };

export function HomeColors() {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: 0.2 });
  const [playing, setPlaying] = useState(false);
  const [linkHovered, setLinkHovered] = useState(false);
  const [linkFocused, setLinkFocused] = useState(false);
  const rotating = playing && visible && !linkHovered && !linkFocused;
  const [selection, setSelection] = useState({ index: 0 });
  const selected = filament.colors[selection.index] ?? filament.colors[0];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPlaying(!media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    // Restart the full interval even when the visitor reselects the same tone.
    const timer = window.setTimeout(() => {
      setSelection({ index: (selection.index + 1) % filament.colors.length });
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [rotating, selection]);

  return (
    <section ref={section} id="colores" aria-labelledby="colores-titulo" className="grid bg-sand/35 md:grid-cols-[58%_42%]">
      <div data-reveal="rise" className="px-[5cqw] pt-12 md:pt-[min(5cqw,8rem)]">
        <h2 id="colores-titulo" className="font-serif text-[clamp(2.65rem,5cqw,6rem)] leading-[0.98] tracking-[-0.04em]">
          Los <em>colores</em>
        </h2>
        <p className="mt-5 max-w-lg leading-relaxed text-pretty lg:text-lg">
          Del beige cálido de la arena al negro de la obsidiana.
          Cuatro tonos de acabado mate para jugar con la luz de tu espacio.
        </p>
      </div>
      <div className="relative mt-7 aspect-[2/1] overflow-hidden md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:aspect-auto">
        {filament.colors.map((tone) => {
          const active = tone.id === selected.id;
          return (
            <Image
              key={tone.id}
              src={palettePhotos[tone.id]}
              alt={active ? `Detalle conceptual de ${toneStudy.title} en ${tone.name}` : ""}
              aria-hidden={!active}
              fill
              unoptimized
              placeholder="blur"
              className={`object-cover object-[50%_18%] motion-safe:transition-opacity ${active ? "z-1 opacity-100 motion-safe:duration-700" : "opacity-0 motion-safe:delay-700 motion-safe:duration-0"}`}
            />
          );
        })}
        <button
          type="button"
          aria-label={playing ? "Pausar cambio de color" : "Activar cambio automático de color"}
          onClick={() => setPlaying(!playing)}
          className="organic-control absolute right-4 bottom-4 z-2 grid size-11 place-items-center bg-ivory text-forest hover:bg-forest hover:text-ivory motion-safe:transition-colors"
        >
          <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
            <path d={playing ? "M4 3h3v12H4zm7 0h3v12h-3z" : "M5 2.5 15 9 5 15.5z"} />
          </svg>
        </button>
      </div>
      <div data-reveal="rise" className="px-[5cqw] pt-7 pb-12 md:pt-[min(2.5cqw,4rem)] md:pb-[min(5cqw,8rem)]">
        <ul aria-label={`Tonos de ${toneStudy.title}`} className="mx-auto grid max-w-72 grid-cols-2 gap-x-6 gap-y-4 min-[480px]:mx-0 min-[480px]:max-w-3xl min-[480px]:grid-cols-4 min-[480px]:gap-x-[1.2cqw]">
          {filament.colors.map((tone, index) => (
            <li key={tone.id}>
              <button
                aria-pressed={tone.id === selected.id}
                onClick={() => setSelection({ index })}
                className="group flex w-full flex-col items-center gap-2 font-serif text-[clamp(1.375rem,2.1cqw,2rem)] leading-tight font-medium tracking-tight"
              >
                <span className="organic-control block w-full max-w-44 border border-transparent p-1 group-hover:border-forest/40 group-aria-pressed:border-forest motion-safe:transition-colors [&_svg]:mb-0">
                  <OrganicDot tone={tone} large />
                </span>
                {tone.name}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs leading-relaxed text-balance">Los tonos son aproximados y pueden variar en pantalla.</p>
        <Link href={`/tienda?color=${selected.id}#macetas`}
          onMouseEnter={() => setLinkHovered(true)}
          onMouseLeave={() => setLinkHovered(false)}
          onFocus={() => setLinkFocused(true)}
          onBlur={() => setLinkFocused(false)}
          className="explore-link group mt-6 inline-flex min-h-12 items-center gap-6 bg-forest px-7 text-sm font-medium text-ivory motion-safe:transition-colors">
          Ver todas en {selected.name}
          <span className="-rotate-90 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"><Arrow /></span>
        </Link>
      </div>
    </section>
  );
}
