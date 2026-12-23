"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { initialFilters, type Option } from "@/features/catalog/catalog";

function useCatalogView() {
  const [compact, setCompact] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [tones, setTones] = useState<Record<string, Option["tone"]["id"]>>({});
  return { compact, setCompact, expanded, setExpanded, filters, setFilters, tones, setTones };
}

const CatalogState = createContext<ReturnType<typeof useCatalogView> | null>(null);

// The shop layout survives visits to a product and resets when leaving the shop.
export function CatalogStateProvider({ children }: { children: ReactNode }) {
  const view = useCatalogView();
  return <CatalogState.Provider value={view}>{children}</CatalogState.Provider>;
}

export function useCatalogState() {
  const view = useContext(CatalogState);
  if (!view) throw new Error("CatalogStateProvider is missing from the shop layout");
  return view;
}
