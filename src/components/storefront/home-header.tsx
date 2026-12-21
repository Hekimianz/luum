"use client";

import { useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";

export function HomeHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <header
      id="inicio"
      className="relative z-10 grid h-17 grid-cols-[1fr_auto_1fr] items-center px-[5vw] md:h-20"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-controls="secciones"
        aria-expanded={open}
        className="-ml-2 grid size-11 place-items-center md:hidden"
        onClick={() => setOpen(!open)}
      >
        <svg aria-hidden width="25" height="24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d={open ? "M4 4l16 16M4 20 20 4" : "M1 8h23M1 16h23"} />
        </svg>
      </button>
      <nav
        id="secciones"
        aria-label="Principal"
        className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col bg-ivory px-[5vw] pb-5 text-sm font-medium underline-offset-6 md:static md:flex md:flex-row md:gap-[1.5vw] md:p-0 md:text-xs lg:gap-[2.4vw] lg:text-sm`}
        onClick={() => setOpen(false)}
      >
        <a className="py-3 hover:underline" href="#macetas">Macetas</a>
        <a className="py-3 hover:underline" href="#colores">Colores</a>
        <a className="py-3 hover:underline" href="#estudio">El estudio</a>
        <a className="py-3 hover:underline" href="#nombre">El nombre</a>
      </nav>
      <BrandLogo className="w-[32vw] max-w-40 md:w-[15vw]" />
      <p className="flex items-center justify-self-end gap-2 text-[0.58rem] font-semibold tracking-widest uppercase md:text-[0.67rem] md:tracking-[0.16em]">
        <span aria-hidden className="size-2 rounded-full bg-terracotta" />
        <span className="md:hidden">Pronto</span>
        <span className="hidden md:inline">Tienda próximamente</span>
      </p>
    </header>
  );
}
