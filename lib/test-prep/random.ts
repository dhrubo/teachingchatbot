import { randomInt } from "node:crypto";

/** Inclusive random integer in [min, max]. */
export function randInt(min: number, max: number): number {
  return randomInt(min, max + 1);
}

export function pick<T>(items: readonly T[]): T {
  const chosen = items[randomInt(0, items.length)];
  if (chosen === undefined) {
    throw new Error("Cannot pick from an empty list");
  }
  return chosen;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    const tmp = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Re-rolls `make` until `isValid` passes. Generators use this to keep numbers
 * "exam friendly" (whole answers, sensible sizes) without hand-listing every
 * combination.
 */
export function generateUntil<T>(
  make: () => T,
  isValid: (value: T) => boolean,
  maxTries = 500
): T {
  for (let i = 0; i < maxTries; i++) {
    const value = make();
    if (isValid(value)) {
      return value;
    }
  }
  throw new Error("Could not generate a valid question");
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

/** Number to string with float noise removed and trailing zeros trimmed. */
export function fmt(n: number, dp = 6): string {
  const rounded = Number(n.toFixed(dp));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

export function roundTo(n: number, dp: number): number {
  const factor = 10 ** dp;
  return Math.round((n + Number.EPSILON) * factor) / factor;
}

/** Money: whole pounds stay whole ("92"), otherwise 2 d.p. ("172.50"). */
export function money(n: number): string {
  const r = roundTo(n, 2);
  return Number.isInteger(r) ? String(r) : r.toFixed(2);
}

/** Always 2 d.p. ("1157.63"), rounding half up rather than via float noise. */
export function pence(n: number): string {
  return roundTo(n, 2).toFixed(2);
}

/** True when n has at most `dp` decimal places (allowing float noise). */
export function hasAtMostDp(n: number, dp: number): boolean {
  const scaled = n * 10 ** dp;
  return Math.abs(scaled - Math.round(scaled)) < 1e-6;
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) {
    return false;
  }
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      return false;
    }
  }
  return true;
}

/** Signed term for display, e.g. (+5) -> "+ 5", (-3) -> "− 3". */
export function signed(n: number): string {
  return n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
}

/** Display a number with a typographic minus sign. */
export function num(n: number): string {
  return n < 0 ? `−${fmt(Math.abs(n))}` : fmt(n);
}

/** Coefficient + variable, e.g. (1,"x") -> "x", (3,"x") -> "3x". */
export function term(coef: number, variable: string): string {
  if (coef === 1) {
    return variable;
  }
  if (coef === -1) {
    return `−${variable}`;
  }
  return `${num(coef)}${variable}`;
}

const SUPERSCRIPTS: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

export function superscript(n: number): string {
  return String(n)
    .split("")
    .map((d) => SUPERSCRIPTS[d] ?? d)
    .join("");
}
