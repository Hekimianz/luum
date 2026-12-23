"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { addLine, readLines, restoreLine, setQuantity, type CartLine } from "./cart";

const storageKey = "luum.cart.v1";
const changed = "luum:cart-change";
let fallback: string | undefined;

function subscribe(refresh: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === null || event.key === storageKey) refresh();
  }
  window.addEventListener("storage", sync);
  window.addEventListener(changed, refresh);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(changed, refresh);
  };
}

function snapshot() {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function update(change: (current: CartLine[]) => CartLine[]) {
  const next = JSON.stringify(change(readLines(snapshot())));
  try {
    localStorage.setItem(storageKey, next);
    fallback = undefined;
  } catch {
    // Keep the current tab usable when storage is blocked or full.
    fallback = next;
  }
  window.dispatchEvent(new Event(changed));
}

function useBagState() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const lines = useMemo(() => readLines(raw ?? "[]"), [raw]);
  const [opener, setOpener] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const dismiss = () => setOpener(null);
    window.addEventListener("popstate", dismiss);
    return () => window.removeEventListener("popstate", dismiss);
  }, []);

  return {
    lines,
    ready: raw !== null,
    temporary: raw !== null && fallback !== undefined,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    opener,
    openBag: (element: HTMLElement) => setOpener(element),
    closeBag: () => setOpener(null),
    add(line: CartLine, element: HTMLElement) {
      update((current) => addLine(current, line));
      setOpener(element);
    },
    changeQuantity(key: string, quantity: number) {
      update((current) => setQuantity(current, key, quantity));
    },
    restore(line: CartLine, position: number) {
      update((current) => restoreLine(current, line, position));
    },
  };
}

const BagContext = createContext<ReturnType<typeof useBagState> | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const bag = useBagState();
  return <BagContext.Provider value={bag}>{children}</BagContext.Provider>;
}

export function useCart() {
  const bag = useContext(BagContext);
  if (!bag) throw new Error("CartProvider is missing");
  return bag;
}
