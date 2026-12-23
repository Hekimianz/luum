"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRef } from "react";
import { useCart } from "@/features/cart/cart-provider";
import { BagIcon } from "./illustrations";
import { CartContents, PieceCount } from "./cart-contents";

export function CartButton({ onOpen }: { onOpen: () => void }) {
  const { count, opener, openBag, closeBag } = useCart();
  const button = useRef<HTMLButtonElement>(null);
  const restore = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={!!opener} onOpenChange={(open) => {
      if (open && button.current) {
        onOpen();
        openBag(button.current);
      } else closeBag();
    }}>
      <Dialog.Trigger
        ref={button}
        aria-label={`Abrir bolsa, ${count} ${count === 1 ? "pieza" : "piezas"}`}
        className="organic-control relative -mr-2 grid size-11 shrink-0 place-items-center hover:bg-sand/40 motion-safe:transition-colors"
      >
        <BagIcon />
        {count > 0 && (
          <span className="organic-control absolute top-0 right-0 grid h-5 min-w-5 place-items-center bg-forest px-1 text-[0.65rem] font-semibold text-ivory tabular-nums">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="cart-overlay fixed inset-0 z-40 bg-forest/50" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => { restore.current = opener; }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (restore.current?.isConnected) restore.current.focus({ preventScroll: true });
          }}
          className="cart-panel fixed inset-y-0 right-0 z-50 flex h-dvh w-full max-w-[32rem] flex-col overflow-y-auto bg-[#f6f5ef] bg-[url('/luum-paper.svg')]"
        >
          <div className={`mx-5 flex shrink-0 items-center gap-4 sm:mx-9 ${count ? "border-b border-forest/25 py-5 sm:py-7" : "pt-5 sm:pt-7"}`}>
            <Dialog.Title className={count ? "font-serif text-5xl leading-none tracking-[-0.05em] sm:text-6xl" : "sr-only"}>
              Tu <em>bolsa</em>
            </Dialog.Title>
            <PieceCount />
            <Dialog.Close aria-label="Cerrar bolsa" className="organic-control ml-auto grid size-11 place-items-center border border-forest/25 hover:bg-sand/40">
              <svg aria-hidden width="20" height="20" stroke="currentColor" strokeWidth="1.4">
                <path d="M3 3l14 14M3 17 17 3" />
              </svg>
            </Dialog.Close>
          </div>
          <CartContents drawer />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
