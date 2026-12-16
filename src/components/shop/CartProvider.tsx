"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import { cartReducer, parseCart } from "@/lib/domain/cart";
import type { CartLine } from "@/lib/domain/types";

const STORAGE_KEY = "barno-cart-v1";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (line: CartLine) => void;
  setQty: (index: number, qty: number) => void;
  remove: (index: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  try {
    return parseCart(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(
    (s: { lines: CartLine[]; ready: boolean }, a: Parameters<typeof cartReducer>[1] | { type: "ready"; lines: CartLine[] }) =>
      a.type === "ready" ? { lines: a.lines, ready: true } : { ...s, lines: cartReducer(s.lines, a) },
    { lines: [], ready: false },
  );
  const loaded = useRef(false);

  useEffect(() => {
    dispatch({ type: "ready", lines: readStorage() });
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: "replace", lines: parseCart(e.newValue) });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
    } catch {}
  }, [state]);

  const add = useCallback((line: CartLine) => dispatch({ type: "add", line }), []);
  const setQty = useCallback((index: number, qty: number) => dispatch({ type: "setQty", index, qty }), []);
  const remove = useCallback((index: number) => dispatch({ type: "remove", index }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo(
    () => ({
      lines: state.lines,
      ready: state.ready,
      count: state.lines.reduce((n, l) => n + l.qty, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [state, add, setQty, remove, clear],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
