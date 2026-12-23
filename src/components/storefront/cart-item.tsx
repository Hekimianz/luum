"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { productLink } from "@/features/catalog/catalog";
import { useCart } from "@/features/cart/cart-provider";
import type { CartItem } from "@/features/cart/cart";
import { formatPrice } from "@/lib/money";
import { QuantityControl } from "./quantity-control";
import { BagIcon } from "./illustrations";
import { OrganicDot } from "./organic-dot";

export function CartRow({ item, onRemove }: { item: CartItem; onRemove: () => void }) {
  const { changeQuantity, closeBag } = useCart();
  const { key, design, option, amount, line, tone } = item;
  const [failed, setFailed] = useState(false);
  const name = design?.title ?? "Maceta";
  const label = [name, tone?.name, line.size].filter(Boolean).join(" · ");
  const available = design && option && amount !== null;
  const picture = option && !failed ? (
    <Image
      src={option.image}
      alt={`${option.alt} en tono ${option.tone.name}`}
      fill
      sizes="(min-width: 768px) 190px, 30vw"
      unoptimized={typeof option.image !== "string" || option.image.startsWith("http://")}
      className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-has-[a:hover]:scale-[1.035]"
      onError={() => setFailed(true)}
    />
  ) : <BagIcon />;

  return (
    <li className="group relative grid grid-cols-[30%_1fr] items-center gap-x-[5%] py-6 @xl:grid-cols-[28%_1fr] @xl:py-[clamp(2rem,5cqw,4.5rem)]">
      <div className="catalog-photo relative grid aspect-[4/5] w-full place-items-center overflow-hidden bg-sand/30 @xl:aspect-square">
        {picture}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="font-serif text-[clamp(1.9rem,7.8cqw,4.5rem)] leading-none tracking-[-0.045em] [overflow-wrap:anywhere]">
            {available ? (
              <Link aria-label={label} href={productLink(design, option)} onNavigate={closeBag} className="group/name after:absolute after:inset-0">
                {name}
                <svg aria-hidden width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4"
                  className="ml-3 hidden align-middle text-forest/65 group-hover/name:text-forest motion-safe:transition-transform motion-safe:group-hover/name:translate-x-0.5 motion-safe:group-hover/name:-translate-y-0.5 @xl:inline">
                  <path d="M2 16 16 2M3 2h13v13" />
                </svg>
              </Link>
            ) : name}
          </h3>
          {amount !== null && Number.isSafeInteger(amount) && (
            <span className="text-sm font-medium tracking-tight tabular-nums @xl:text-[clamp(1rem,2.7cqw,1.5rem)]">{formatPrice(amount)}</span>
          )}
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs @xl:mt-3 @xl:text-sm [&_svg]:size-4">
          {tone && <><OrganicDot tone={tone} />{tone.name}</>}
          {line.size && <span>· {line.size}</span>}
          {line.quantity > 1 && option?.price != null && (
            <span className="ml-auto text-xs tabular-nums">{formatPrice(option.price)} c/u</span>
          )}
        </p>
        {!available && <p className="mt-3 text-sm font-medium">Ya no está disponible</p>}
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-x-1 @xl:mt-[clamp(1.5rem,4cqw,3rem)]">
          {available ? (
            <QuantityControl label={label} quantity={line.quantity} onChange={(value) => changeQuantity(key, value)} />
          ) : <span className="text-sm">Cantidad · {line.quantity}</span>}
          <button
            aria-label={`Eliminar ${label}`}
            className="group/remove inline-flex min-h-11 items-center gap-1.5 text-xs text-forest/80 hover:text-forest"
            onClick={onRemove}
          >
            <svg aria-hidden width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"
              className="hidden @[21rem]:block">
              <path d="M3 6.5 4 16h8l1-9.5M6.5 7.5v6m3-6v6" />
              <path className="origin-[2px_4px] motion-safe:transition-transform motion-safe:group-hover/remove:-rotate-12" d="M1.5 4h13M6 4V1.5h4V4" />
            </svg>
            <span className="underline-offset-4 group-hover/remove:underline">Eliminar</span>
          </button>
        </div>
      </div>
    </li>
  );
}
