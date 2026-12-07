"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type TechFilterContextValue = {
  selectedTech: string | null;
  setSelectedTech: (tech: string | null) => void;
  toggleTech: (tech: string) => void;
  clearTech: () => void;
};

const TechFilterContext = createContext<TechFilterContextValue | null>(null);

export function TechFilterProvider({ children }: { children: ReactNode }) {
  const [selectedTech, setSelectedTechState] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const initial = new URLSearchParams(window.location.search)
      .get("tech")
      ?.trim();
    if (initial) {
      queueMicrotask(() => {
        if (active) setSelectedTechState(initial);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const setSelectedTech = useCallback((tech: string | null) => {
    const normalized = tech?.trim() || null;
    setSelectedTechState(normalized);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (normalized) {
        url.searchParams.set("tech", normalized);
      } else {
        url.searchParams.delete("tech");
      }
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  const toggleTech = useCallback(
    (tech: string) => {
      const trimmed = tech.trim();
      if (!trimmed) return;
      setSelectedTech(
        selectedTech?.toLowerCase() === trimmed.toLowerCase() ? null : trimmed
      );
    },
    [selectedTech, setSelectedTech]
  );

  const clearTech = useCallback(() => {
    setSelectedTech(null);
  }, [setSelectedTech]);

  return (
    <TechFilterContext.Provider
      value={{ selectedTech, setSelectedTech, toggleTech, clearTech }}
    >
      {children}
    </TechFilterContext.Provider>
  );
}

export function useTechFilter(): TechFilterContextValue {
  const ctx = useContext(TechFilterContext);
  if (!ctx) {
    return {
      selectedTech: null,
      setSelectedTech: () => {},
      toggleTech: () => {},
      clearTech: () => {},
    };
  }
  return ctx;
}
