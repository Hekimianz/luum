"use client";

import Image from "next/image";
import { useState } from "react";
import scene from "./images/studio-peperomia.webp";
import detail from "./images/tones/detail-earth-brown.webp";

const portrait = "absolute inset-0 overflow-hidden rounded-tl-[38%_44%]";
const inset = "absolute -right-[8%] -bottom-[6%] z-1 aspect-square w-[37%] rounded-full";

export function StudioStudy() {
  const [zoom, setZoom] = useState(false);
  return (
    <figure className="self-center pt-12 pr-[13cqw] pb-10 pl-[5cqw] md:py-[6cqw] md:pr-[4cqw]">
      <div data-reveal="rise" className="relative aspect-square">
        <div className={zoom ? `${inset} overflow-hidden border-[5px] border-forest` : portrait}>
          <Image
            src={scene}
            alt="Escena conceptual de la maceta Espiral en Raíz con una peperomia junto a la ventana"
            fill
            unoptimized
            placeholder="blur"
            className="object-cover"
          />
        </div>
        <div className={zoom ? portrait : `${inset} overflow-hidden border-[5px] border-forest`}>
          <Image
            src={detail}
            unoptimized
            alt="Detalle conceptual de las líneas de impresión en un relieve color Raíz"
            fill
            placeholder="blur"
            className="object-cover"
          />
        </div>
        <button
          type="button"
          aria-label="Ampliar textura de Espiral"
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
          className={`${inset} group focus-visible:outline-ivory`}
        >
          <span className="organic-control absolute right-[3%] bottom-[4%] grid size-9 place-items-center bg-ivory text-forest group-hover:bg-sand motion-safe:transition-colors lg:size-11">
            <svg aria-hidden width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="8.5" cy="8.5" r="6.5" />
              <path d="m13 13 5.5 5.5M5.5 8.5h6" />
              {!zoom && <path d="M8.5 5.5v6" />}
            </svg>
          </span>
        </button>
      </div>
      <figcaption className="mt-3 max-w-[68%] text-xs leading-relaxed text-ivory/80">
        La planta no está incluida.
      </figcaption>
    </figure>
  );
}
