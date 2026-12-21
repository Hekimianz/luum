"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { filament } from "@/features/catalog/materials";
import { OrganicDot } from "./organic-dot";
import { ContourLines } from "./illustrations";
import folds from "./images/folds.webp";
import rings from "./images/rings.webp";
import spiral from "./images/spiral.webp";

const studies = [
  {
    title: "Espiral",
    image: spiral,
    alt: "Maceta redondeada con relieves que giran en diagonal",
    color: "beige",
    note: "Las hojas de una roseta crecen alrededor de un centro. Tomamos ese giro y lo llevamos de la base al borde de la maceta. La luz dibuja una curva distinta en cada relieve.",
  },
  {
    title: "Pliegues",
    image: folds,
    alt: "Maceta cilíndrica de contorno ondulado",
    color: "earth-brown",
    note: "Vista desde arriba, la boca de la maceta recuerda el contorno de una flor. De frente, los pétalos se convierten en pliegues que bajan en línea recta hasta la base.",
  },
  {
    title: "Anillos",
    image: rings,
    alt: "Maceta baja y ancha formada por tres anillos redondeados",
    color: "navy-blue",
    note: "Una gota cae y los círculos se abren en el agua. Imaginamos esas ondas una sobre otra, con una línea de sombra entre cada par de anillos.",
  },
] satisfies {
  title: string;
  image: typeof spiral;
  alt: string;
  color: (typeof filament.colors)[number]["id"];
  note: string;
}[];

export function ShapeGallery() {
  const reduceMotion = useReducedMotion();

  return (
    <ul className="grid gap-9 md:grid-cols-3 md:gap-[2vw]">
      {studies.map(({ title, image, alt, color, note }) => {
        const tone = filament.colors.find(({ id }) => id === color);
        return (
          <li key={title} data-reveal="rise">
            <Dialog.Root>
              <Dialog.Trigger className="group block w-full text-left" aria-label={`Ver detalle de ${title}`}>
                <span className="study-photo relative block aspect-square overflow-hidden md:aspect-[5/6]">
                  <Image
                    src={image}
                    alt={`${alt} en tono ${tone?.name}`}
                    fill
                    sizes="(min-width: 768px) 29vw, 90vw"
                    placeholder="blur"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-visible:scale-[1.035]"
                  />
                  <span className="organic-control absolute right-4 bottom-4 grid size-11 place-items-center bg-ivory group-hover:bg-forest group-hover:text-ivory group-focus-visible:bg-forest group-focus-visible:text-ivory motion-safe:transition-colors">
                    <svg aria-hidden width="18" height="18" stroke="currentColor" strokeWidth="1.4">
                      <path d="M1 9h16M9 1v16" />
                    </svg>
                  </span>
                </span>
                <span className="mt-4 flex items-center justify-between">
                  <span className="font-serif text-4xl tracking-tight">{title}</span>
                  <span className="flex items-center gap-2 text-sm">
                    <OrganicDot tone={tone} />
                    {tone?.name}
                  </span>
                </span>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-forest/60 p-4">
                  <Dialog.Content asChild>
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="relative grid w-full max-w-lg items-center bg-ivory md:max-w-5xl md:grid-cols-[55%_1fr]"
                    >
                      <Dialog.Close aria-label="Cerrar" className="organic-control absolute top-3 right-3 z-10 grid size-11 place-items-center bg-ivory hover:bg-forest hover:text-ivory motion-safe:transition-colors">
                        <svg aria-hidden width="22" height="22" stroke="currentColor" strokeWidth="1.5">
                          <path d="M3 3l16 16M3 19 19 3" />
                        </svg>
                      </Dialog.Close>
                      <Image
                        src={image}
                        alt={alt}
                        sizes="(min-width: 768px) min(55vw, 564px), 100vw"
                        className="aspect-square w-full object-cover md:aspect-[4/5]"
                      />
                      <ContourLines className="right-0 hidden w-[20%] lg:block" />
                      <div className="p-7 md:p-[min(4vw,4rem)]">
                        <p className="flex items-center gap-2.5 text-xs tracking-widest uppercase">
                          <OrganicDot tone={tone} /> Concepto en {tone?.name}
                        </p>
                        <Dialog.Title className="mt-3 font-serif text-5xl tracking-tight lg:text-7xl">{title}</Dialog.Title>
                        <Dialog.Description className="mt-4 leading-relaxed text-pretty">{note}</Dialog.Description>
                      </div>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Overlay>
              </Dialog.Portal>
            </Dialog.Root>
          </li>
        );
      })}
    </ul>
  );
}
