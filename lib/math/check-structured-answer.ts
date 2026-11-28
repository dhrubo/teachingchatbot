import type { QuizAnswerFormat } from "@/lib/db/schema";
import { parseSpokenMaths } from "@/lib/voice/spoken-maths";
import { checkMathAnswer, type MathAnswerCheckResult } from "./check-answer";

/*
 * Deterministic graders for answers that a plain numeric comparison gets
 * wrong: a ratio must be fully simplified, "360" is not a prime
 * factorisation, an inequality needs the right direction, and a fraction
 * question should not accept a rounded decimal.
 */

const SUPERSCRIPT_TO_POWER: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

function normaliseSymbols(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[−–—]/g, "-")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (sup) => {
      const digits = sup
        .split("")
        .map((c) => SUPERSCRIPT_TO_POWER[c] ?? "")
        .join("");
      return `^${digits}`;
    });
}

function textKey(raw: string): string {
  return normaliseSymbols(raw)
    .replace(/^(?:a|an|the)\s+/, "")
    .replace(/square\s*root\s*(?:of)?|sqrt|root/g, "√")
    .replace(/\bpi\b/g, "π")
    .replace(/[()]/g, "")
    .replace(/[\s'"`!?,]/g, "")
    .replace(/[-]+(?=[a-z])/g, "")
    .replace(/\.$/, "");
}

function parseNumber(raw: string): number | null {
  const s = raw.trim();
  if (!s) {
    return null;
  }
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) {
    const den = Number(frac[2]);
    return den === 0 ? null : Number(frac[1]) / den;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

function result(
  isCorrect: boolean,
  learnerInput: string,
  feedback?: string
): MathAnswerCheckResult {
  return {
    isCorrect,
    normalizedLearnerAnswer: learnerInput.trim(),
    needsClarification: false,
    roundingHint: feedback,
  };
}

function candidatesFor(learnerInput: string): string[] {
  const spoken = parseSpokenMaths(learnerInput);
  const values = spoken.candidates.map((c) => c.value).filter(Boolean);
  return [...new Set([learnerInput, ...values])];
}

// ---------------------------------------------------------------- text

function checkText(
  learnerInput: string,
  targets: string[]
): MathAnswerCheckResult {
  const wanted = new Set(targets.map(textKey));
  const isCorrect = candidatesFor(learnerInput).some((c) =>
    wanted.has(textKey(c))
  );
  return result(isCorrect, learnerInput);
}

// ---------------------------------------------------------------- ratio

function parseRatio(raw: string): number[] | null {
  const s = normaliseSymbols(raw)
    .replace(/(\d)\s*to\s*(?=[\d.])/g, "$1:")
    .replace(/[£p\s]|cm|kg|ml/g, "");
  if (!s.includes(":")) {
    return null;
  }
  const parts = s.split(":").map(parseNumber);
  return parts.every((p): p is number => p !== null) ? parts : null;
}

function checkRatio(
  learnerInput: string,
  canonical: string,
  variants: string[]
): MathAnswerCheckResult {
  const target = parseRatio(canonical);
  if (!target) {
    return checkMathAnswer({
      learnerInput,
      canonicalAnswer: canonical,
      acceptedVariants: variants,
    });
  }

  let feedback: string | undefined;
  for (const candidate of candidatesFor(learnerInput)) {
    const parts = parseRatio(candidate);
    if (!parts) {
      continue;
    }
    if (
      parts.length === target.length &&
      parts.every((p, i) => nearlyEqual(p, target[i] as number))
    ) {
      return result(true, learnerInput);
    }
    const scale = (parts[0] ?? 0) / (target[0] ?? 1);
    const equivalent =
      parts.length === target.length &&
      scale > 0 &&
      parts.every((p, i) => nearlyEqual(p, (target[i] as number) * scale));
    if (equivalent) {
      feedback =
        target[0] === 1
          ? "That ratio is equivalent, but it isn't in the form the question asked for — make the first part 1."
          : "That ratio is equivalent, but not fully simplified (or not using whole numbers). Divide again by a common factor.";
    } else if (
      parts.length === target.length &&
      [...parts].reverse().every((p, i) => nearlyEqual(p, target[i] as number))
    ) {
      feedback ??=
        "Check the ORDER of your ratio matches the order in the question.";
    }
  }

  // Bare "n" for a "1 : n" question.
  const bareVariants = variants.filter((v) => !v.includes(":"));
  if (bareVariants.length > 0 && !learnerInput.includes(":")) {
    const numeric = checkMathAnswer({
      learnerInput,
      canonicalAnswer: bareVariants[0] as string,
      acceptedVariants: bareVariants.slice(1),
    });
    if (numeric.isCorrect) {
      return result(true, learnerInput);
    }
  }

  return result(false, learnerInput, feedback);
}

// ---------------------------------------------------------------- fraction

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

function checkFraction(
  learnerInput: string,
  canonical: string
): MathAnswerCheckResult {
  const target = parseNumber(canonical);
  let feedback: string | undefined;
  for (const candidate of candidatesFor(learnerInput)) {
    const s = normaliseSymbols(candidate).replace(/\s+/g, "");
    const m = s.match(/^(-?\d+)\/(\d+)$/);
    if (!m) {
      if (parseNumber(s) !== null) {
        feedback = "Give your answer as a fraction, like a/b.";
      }
      continue;
    }
    const n = Number(m[1]);
    const d = Number(m[2]);
    if (d === 0 || target === null || !nearlyEqual(n / d, target)) {
      continue;
    }
    if (gcd(n, d) === 1) {
      return result(true, learnerInput);
    }
    feedback = "Right value — now simplify the fraction fully.";
  }
  return result(false, learnerInput, feedback);
}

// ---------------------------------------------------------------- inequality

type Inequality = { variable: string; op: string; value: number };

const FLIP_OP: Record<string, string> = {
  "<": ">",
  ">": "<",
  "<=": ">=",
  ">=": "<=",
};

function parseInequality(raw: string): Inequality | null {
  const s = normaliseSymbols(raw)
    .replace(/≤|=</g, "<=")
    .replace(/≥|=>/g, ">=")
    .replace(/\s+/g, "");
  const left = s.match(/^([a-z])(<=|>=|<|>)(.+)$/);
  if (left) {
    const value = parseNumber(left[3] as string);
    return value === null
      ? null
      : { variable: left[1] as string, op: left[2] as string, value };
  }
  const right = s.match(/^(.+?)(<=|>=|<|>)([a-z])$/);
  if (right) {
    const value = parseNumber(right[1] as string);
    return value === null
      ? null
      : {
          variable: right[3] as string,
          op: FLIP_OP[right[2] as string] as string,
          value,
        };
  }
  return null;
}

function checkInequality(
  learnerInput: string,
  canonical: string
): MathAnswerCheckResult {
  const target = parseInequality(canonical);
  if (!target) {
    return result(false, learnerInput);
  }
  let feedback: string | undefined;
  for (const candidate of candidatesFor(learnerInput)) {
    const parsed = parseInequality(candidate);
    if (!parsed) {
      continue;
    }
    if (!nearlyEqual(parsed.value, target.value)) {
      continue;
    }
    if (parsed.op === target.op) {
      return result(true, learnerInput);
    }
    feedback =
      "Right number, wrong inequality sign — did you need to flip it, or should the end value be included (≤ / ≥)?";
  }
  if (!feedback && parseNumber(normaliseSymbols(learnerInput)) !== null) {
    feedback = `Write the full inequality, e.g. ${canonical}.`;
  }
  return result(false, learnerInput, feedback);
}

// ---------------------------------------------------------------- integer list

function integerSet(raw: string): number[] | null {
  const s = normaliseSymbols(raw);
  if (/\d\.\d/.test(s)) {
    return null;
  }
  const matches = s.match(/-?\d+/g);
  if (!matches) {
    return null;
  }
  return [...new Set(matches.map(Number))].sort((a, b) => a - b);
}

function checkIntegerList(
  learnerInput: string,
  canonical: string
): MathAnswerCheckResult {
  const target = integerSet(canonical) ?? [];
  const given = integerSet(learnerInput);
  if (!given) {
    return result(false, learnerInput, "List whole numbers, e.g. -1, 0, 1, 2.");
  }
  const isCorrect =
    given.length === target.length && given.every((v, i) => v === target[i]);
  if (isCorrect) {
    return result(true, learnerInput);
  }
  const missing = target.filter((v) => !given.includes(v)).length;
  const extra = given.filter((v) => !target.includes(v)).length;
  return result(
    false,
    learnerInput,
    missing > 0 && extra === 0
      ? "You're missing at least one value — check both ends of the range."
      : extra > 0 && missing === 0
        ? "You've included a value that doesn't fit — check whether each end is < or ≤."
        : undefined
  );
}

// ---------------------------------------------------------------- prime factors

function isPrime(n: number): boolean {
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

function parseFactorProduct(raw: string): Map<number, number> | null {
  const s = normaliseSymbols(raw)
    .replace(/\s*(?:\*|×|x|·|\bby\b|\btimes\b)\s*/g, "*")
    .replace(/\s+/g, "*");
  const tokens = s.split("*").filter(Boolean);
  if (tokens.length === 0) {
    return null;
  }
  const powers = new Map<number, number>();
  for (const token of tokens) {
    const m = token.match(/^(\d+)(?:\^(\d+))?$/);
    if (!m) {
      return null;
    }
    const base = Number(m[1]);
    const exp = m[2] ? Number(m[2]) : 1;
    powers.set(base, (powers.get(base) ?? 0) + exp);
  }
  return powers;
}

function productOf(powers: Map<number, number>): number {
  let total = 1;
  for (const [base, exp] of powers) {
    total *= base ** exp;
  }
  return total;
}

function checkPrimeFactors(
  learnerInput: string,
  canonical: string
): MathAnswerCheckResult {
  const targetPowers = parseFactorProduct(canonical);
  const target = targetPowers ? productOf(targetPowers) : Number.NaN;
  const given = parseFactorProduct(learnerInput);
  if (!given) {
    return result(
      false,
      learnerInput,
      "Write it as primes multiplied together, e.g. 2^3 × 3 × 5."
    );
  }
  if (productOf(given) !== target) {
    return result(
      false,
      learnerInput,
      "Those factors don't multiply back to the original number — check your factor tree."
    );
  }
  const allPrime = [...given.keys()].every(isPrime);
  if (!allPrime) {
    return result(
      false,
      learnerInput,
      "Every factor must be PRIME — keep splitting the numbers that aren't prime."
    );
  }
  return result(true, learnerInput);
}

// ---------------------------------------------------------------- dispatch

export function checkStructuredAnswer(input: {
  format: Exclude<QuizAnswerFormat, "math">;
  learnerInput: string;
  canonicalAnswer: string;
  acceptedVariants?: string[];
}): MathAnswerCheckResult {
  const variants = input.acceptedVariants ?? [];
  switch (input.format) {
    case "text":
      return checkText(input.learnerInput, [
        input.canonicalAnswer,
        ...variants,
      ]);
    case "ratio":
      return checkRatio(input.learnerInput, input.canonicalAnswer, variants);
    case "fraction":
      return checkFraction(input.learnerInput, input.canonicalAnswer);
    case "inequality":
      return checkInequality(input.learnerInput, input.canonicalAnswer);
    case "integer-list":
      return checkIntegerList(input.learnerInput, input.canonicalAnswer);
    case "prime-factors":
      return checkPrimeFactors(input.learnerInput, input.canonicalAnswer);
    default:
      return result(false, input.learnerInput);
  }
}
