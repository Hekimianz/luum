"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { filament } from "@/features/catalog/materials";

export function StudioDialog() {
  const reduceMotion = useReducedMotion();

  return (
    <Dialog.Root>
      <Dialog.Trigger className="group mt-8 inline-flex min-h-13 items-center gap-8 bg-forest px-6 text-sm font-medium text-ivory hover:bg-forest/90 motion-safe:transition-colors md:mt-10">
        Conoce LUUM
        <svg aria-hidden width="23" height="16" viewBox="0 0 23 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1">
          <path d="M0 8h21m-7-7 7 7-7 7" />
        </svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-forest/45" />
        <Dialog.Content asChild>
          <motion.div
            initial={reduceMotion ? false : { x: "-5%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-y-0 left-0 flex w-full max-w-xl flex-col overflow-y-auto bg-ivory p-[7vw] sm:p-14"
          >
            <Dialog.Close aria-label="Cerrar" className="-mr-3 grid size-11 shrink-0 place-items-center self-end">
              <svg aria-hidden width="24" height="24" stroke="currentColor" strokeWidth="1.5">
                <path d="m3 3 18 18M21 3 3 21" />
              </svg>
            </Dialog.Close>
            <div className="my-auto py-10">
              <Dialog.Title className="font-serif text-6xl tracking-tight">El estudio</Dialog.Title>
              <Dialog.Description className="mt-6 leading-7">
                Somos un estudio de diseño independiente de la Ciudad de México.
                El pliegue de una hoja o la curva de un tallo nos dan el punto
                de partida para diseñar cada maceta.
              </Dialog.Description>
              <p className="mt-4 leading-7">
                Trabajamos bajo pedido. Imprimimos cada pieza en 3D con PLA de
                acabado mate, capa por capa.
              </p>
              <h2 className="mt-12 border-t border-forest/25 pt-6 text-sm font-semibold">Nuestros colores</h2>
              <ul className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                {filament.colors.map(({ id, name, swatch }) => (
                  <li key={id}>
                    <span aria-hidden className="mb-2 block h-16" style={{ backgroundColor: swatch }} />
                    {name}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs leading-5">Los tonos son aproximados y pueden variar en pantalla.</p>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
