"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { OrganicDot } from "./organic-dot";
import { CartButton } from "./cart-button";

const navigation = [
  { href: "/tienda", label: "Tienda" },
  { href: "/contacto", label: "Contáctanos" },
  { href: "/resenas", label: "Reseñas" },
] as const;

export function HomeHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <header
      id="inicio"
      className="store-width relative z-10 grid h-17 grid-cols-[1fr_auto_1fr] items-center px-[min(5vw,122px)] md:h-20"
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
        className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col overflow-y-auto bg-ivory px-[min(5vw,122px)] pb-6 font-serif text-3xl font-medium md:static md:flex md:flex-row md:gap-[1.5vw] md:overflow-visible md:bg-transparent md:p-0 md:font-sans md:text-xs lg:gap-[min(2.4vw,3.5rem)] lg:text-sm`}
        onClick={() => setOpen(false)}
      >
        {navigation.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined}>{label}</Link>
        ))}
      </nav>
      <Link href="/" aria-label="LUUM, inicio">
        <BrandLogo className="w-[32vw] max-w-40 md:w-[15vw]" />
      </Link>
      <div className="flex items-center justify-self-end gap-1.5 md:gap-4 lg:gap-7">
        <p className="flex items-center gap-1.5 text-[0.56rem] font-semibold tracking-widest uppercase md:gap-2 md:text-[0.67rem] md:tracking-[0.16em]">
          <span aria-hidden className="launch-dot relative size-3 shrink-0 text-terracotta">
            <OrganicDot />
          </span>
          <span className="max-[360px]:sr-only md:hidden">Pronto</span>
          <span className="hidden md:inline">Ventas próximamente</span>
        </p>
        <CartButton onOpen={() => setOpen(false)} />
      </div>
    </header>
  );
}
