"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { useRef, useState } from "react";
import type { GalleryPhoto } from "./editorial-photos";
import { Arrow } from "./illustrations";

function Photo({ photo, enlarged = false, thumbnail = false }: {
  photo: GalleryPhoto;
  enlarged?: boolean;
  thumbnail?: boolean;
}) {
  const { image, alt } = photo;
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span className="grid h-full place-items-center bg-ivory p-2 text-xs text-forest">{thumbnail ? "—" : "Imagen no disponible"}</span>;
  }
  return (
    <Image
      src={image}
      alt={thumbnail ? "" : alt}
      fill
      sizes={thumbnail ? "96px" : enlarged ? "100vw" : "(min-width: 768px) 46vw, 90vw"}
      loading={thumbnail ? "lazy" : "eager"}
      unoptimized={typeof image !== "string" || image.startsWith("http://")}
      placeholder={typeof image === "string" ? "empty" : "blur"}
      onError={() => setFailed(true)}
      className={enlarged ? "object-contain" : "object-cover"}
    />
  );
}

function LargePhoto({ photo }: { photo: GalleryPhoto }) {
  const [magnified, setMagnified] = useState(false);
  return (
    <div
      className="relative w-full min-h-0 max-w-[1254px] flex-1 overflow-auto"
      onTouchStart={magnified ? (event) => event.stopPropagation() : undefined}
    >
      <button
        type="button"
        aria-pressed={magnified}
        aria-label="Ver de cerca"
        className="relative block h-full w-full cursor-zoom-in focus-visible:outline-ivory focus-visible:-outline-offset-2 aria-pressed:cursor-zoom-out"
        style={magnified ? { width: "180%", height: "180%" } : undefined}
        onClick={(event) => {
          const button = event.currentTarget;
          const bounds = button.getBoundingClientRect();
          const x = event.detail ? (event.clientX - bounds.left) / bounds.width : 0.5;
          const y = event.detail ? (event.clientY - bounds.top) / bounds.height : 0.5;
          setMagnified(!magnified);
          if (!magnified) {
            requestAnimationFrame(() => {
              const viewport = button.parentElement;
              if (!viewport) return;
              viewport.scrollLeft = button.clientWidth * x - viewport.clientWidth / 2;
              viewport.scrollTop = button.clientHeight * y - viewport.clientHeight / 2;
            });
          }
        }}
      >
        <Photo photo={photo} enlarged />
      </button>
    </div>
  );
}

export function ProductGallery({ photos, title }: { photos: GalleryPhoto[]; title: string }) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];
  if (!photo) return null;
  const multiple = photos.length > 1;
  const move = (step: number) => setIndex((current) => (current + step + photos.length) % photos.length);
  const gestures = {
    onTouchStart(event: React.TouchEvent) {
      const touch = event.touches[0];
      start.current = touch && event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd(event: React.TouchEvent) {
      const touch = event.changedTouches[0];
      const origin = start.current;
      start.current = null;
      if (!origin || !touch) return;
      const dx = touch.clientX - origin.x;
      if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(touch.clientY - origin.y))) move(dx < 0 ? 1 : -1);
    },
    onKeyDown(event: React.KeyboardEvent) {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    },
  };
  const counter = [index + 1, photos.length].map((n) => String(n).padStart(2, "0")).join(" / ");

  return (
    <section aria-label={`Galería de ${title}`} className="min-w-0 md:sticky md:top-4">
      <Dialog.Root>
        <Dialog.Trigger
          aria-label={`Ampliar imagen de ${title}`}
          className="group relative block aspect-[1.12] w-full touch-pan-y cursor-zoom-in md:aspect-square"
          {...gestures}
        >
          <span className="catalog-photo absolute inset-0 overflow-hidden bg-sand/30 motion-safe:[&_img]:animate-[photo-in_350ms_ease-out]">
            <Photo key={index} photo={photo} />
          </span>
          <span className="organic-control absolute right-[4%] bottom-[4%] grid size-11 place-items-center bg-ivory text-forest group-hover:bg-forest group-hover:text-ivory motion-safe:transition-colors">
            <svg aria-hidden width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="9" cy="9" r="6.5" />
              <path d="m14 14 6 6M6 9h6M9 6v6" />
            </svg>
          </span>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-forest bg-[url('/luum-paper.svg')]" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-40 flex flex-col items-center p-4 text-ivory focus-visible:outline-ivory"
            {...gestures}
          >
            <div className="flex w-full items-center justify-between pb-3">
              <Dialog.Title className="font-serif text-4xl tracking-tight md:text-5xl">{title}</Dialog.Title>
              <Dialog.Close aria-label="Cerrar galería" className="organic-control grid size-11 place-items-center bg-ivory text-forest focus-visible:outline-ivory">
                <svg aria-hidden width="22" height="22" stroke="currentColor" strokeWidth="1.5"><path d="M3 3l16 16M3 19 19 3" /></svg>
              </Dialog.Close>
            </div>
            <LargePhoto key={index} photo={photo} />
            <div className="flex w-full max-w-lg items-center justify-between pt-3 text-center text-sm">
              {multiple && <button aria-label="Foto anterior" className="grid size-11 rotate-90 place-items-center focus-visible:outline-ivory" onClick={() => move(-1)}><Arrow /></button>}
              <span aria-live="polite" className="mx-auto">{photo.label} · {counter}</span>
              {multiple && <button aria-label="Foto siguiente" className="grid size-11 -rotate-90 place-items-center focus-visible:outline-ivory" onClick={() => move(1)}><Arrow /></button>}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {multiple && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 lg:mt-[1.2cqw] lg:gap-x-[1.5cqw]">
          <div role="group" aria-label="Elegir foto" className="flex flex-wrap gap-1 lg:gap-2">
            {photos.map((item, i) => (
              <button
                key={item.label}
                aria-label={item.label}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className="size-[clamp(3rem,6.4cqw,6rem)] rounded-[9%_6%_11%_5%] border border-transparent p-0.5 hover:border-forest/40 aria-pressed:border-forest motion-safe:transition-colors lg:p-1"
              >
                <span className="catalog-photo relative block h-full overflow-hidden">
                  <Photo photo={item} thumbnail />
                </span>
              </button>
            ))}
          </div>
          <p aria-live="polite" className="ml-auto text-right text-xs lg:text-sm">
            {photo.label}
            <span className="mt-1 block text-[0.68rem] tracking-widest text-forest/75 tabular-nums lg:text-xs">{counter}</span>
          </p>
          <div className="hidden items-center gap-2 lg:flex">
            <button aria-label="Foto anterior" onClick={() => move(-1)}
              className="organic-control grid size-11 place-items-center border border-forest/30 hover:bg-sand/40 motion-safe:transition-colors">
              <span className="rotate-90"><Arrow /></span>
            </button>
            <button aria-label="Foto siguiente" onClick={() => move(1)}
              className="organic-control grid size-11 place-items-center border border-forest/30 hover:bg-sand/40 motion-safe:transition-colors">
              <span className="-rotate-90"><Arrow /></span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
