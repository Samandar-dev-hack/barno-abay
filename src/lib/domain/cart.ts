import type { CartLine } from "./types";

export type CartAction =
  | { type: "add"; line: CartLine }
  | { type: "setQty"; index: number; qty: number }
  | { type: "remove"; index: number }
  | { type: "clear" }
  | { type: "replace"; lines: CartLine[] };

const MAX_QTY = 10;

const sameLine = (a: CartLine, b: CartLine) => a.productId === b.productId && a.colorId === b.colorId && a.size === b.size;

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      const i = state.findIndex((l) => sameLine(l, action.line));
      if (i === -1) return [...state, { ...action.line, qty: Math.min(MAX_QTY, action.line.qty) }];
      return state.map((l, n) => (n === i ? { ...l, qty: Math.min(MAX_QTY, l.qty + action.line.qty) } : l));
    }
    case "setQty":
      if (action.qty <= 0) return state.filter((_, n) => n !== action.index);
      return state.map((l, n) => (n === action.index ? { ...l, qty: Math.min(MAX_QTY, action.qty) } : l));
    case "remove":
      return state.filter((_, n) => n !== action.index);
    case "clear":
      return [];
    case "replace":
      return action.lines;
  }
}

function isLine(v: unknown): v is CartLine {
  if (!v || typeof v !== "object") return false;
  const l = v as Record<string, unknown>;
  return (
    typeof l.productId === "string" &&
    typeof l.colorId === "string" &&
    typeof l.size === "string" &&
    typeof l.qty === "number" &&
    Number.isInteger(l.qty) &&
    l.qty >= 1
  );
}

export function parseCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isLine).map((l) => ({ ...l, qty: Math.min(MAX_QTY, l.qty) })) : [];
  } catch {
    return [];
  }
}
