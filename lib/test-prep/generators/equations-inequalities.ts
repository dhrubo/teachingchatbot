import {
  fmt,
  generateUntil,
  num,
  pick,
  randInt,
  signed,
  term,
} from "../random";
import type { SkillGenerator, SkillQuestion } from "../types";

function nonZero(min: number, max: number): number {
  return generateUntil(
    () => randInt(min, max),
    (n) => n !== 0
  );
}

function linear(a: number, b: number, v = "x"): string {
  return b === 0 ? term(a, v) : `${term(a, v)} ${signed(b)}`;
}

export const genEquations: SkillGenerator = (level) => {
  if (level === 1) {
    const a = randInt(2, 9);
    const x = nonZero(-5, 12);
    const b = nonZero(-15, 20);
    const c = a * x + b;
    return {
      calculatorAllowed: false,
      promptText: `Solve ${linear(a, b)} = ${num(c)}`,
      hintSpoken: `Undo the ${b > 0 ? `+ ${b}` : `− ${Math.abs(b)}`} first (do the opposite to both sides), then divide by ${a}.`,
      canonicalAnswer: String(x),
      workedSolution: `${term(a, "x")} = ${num(c)} ${b > 0 ? "−" : "+"} ${Math.abs(b)} = ${num(c - b)}, so x = ${num(c - b)} ÷ ${a} = ${num(x)}.`,
    };
  }

  if (level === 2) {
    const c = randInt(1, 6);
    const a = c + randInt(1, 6);
    const x = nonZero(-6, 10);
    const b = nonZero(-12, 15);
    const d = (a - c) * x + b;
    return {
      calculatorAllowed: false,
      promptText: `Solve ${linear(a, b)} = ${linear(c, d)}`,
      hintSpoken: `Get the x terms on one side: subtract ${term(c, "x")} from both sides. Then deal with the numbers.`,
      canonicalAnswer: String(x),
      workedSolution: `${term(a - c, "x")} ${signed(b)} = ${num(d)} → ${term(a - c, "x")} = ${num(d - b)} → x = ${num(x)}.`,
    };
  }

  const form = pick(["bracket", "fraction", "both-sides"] as const);
  const x = nonZero(-4, 12);

  if (form === "bracket") {
    const a = randInt(2, 6);
    const p = randInt(2, 5);
    const q = nonZero(-9, 9);
    const r = a * (p * x + q);
    return {
      calculatorAllowed: false,
      promptText: `Solve ${a}(${linear(p, q)}) = ${num(r)}`,
      hintSpoken: `Either expand the bracket first, or divide both sides by ${a}.`,
      canonicalAnswer: String(x),
      workedSolution: `÷ ${a}: ${linear(p, q)} = ${num(r / a)} → ${term(p, "x")} = ${num(r / a - q)} → x = ${num(x)}.`,
    };
  }

  if (form === "fraction") {
    const a = randInt(2, 6);
    const p = randInt(1, 4);
    const { q, r } = generateUntil(
      () => {
        const qq = nonZero(-9, 9);
        return { q: qq, r: (p * x + qq) / a };
      },
      ({ r }) => Number.isInteger(r)
    );
    return {
      calculatorAllowed: false,
      promptText: `Solve (${linear(p, q)}) ÷ ${a} = ${num(r)}`,
      hintSpoken: `Multiply both sides by ${a} first to get rid of the division.`,
      canonicalAnswer: String(x),
      workedSolution: `× ${a}: ${linear(p, q)} = ${num(r * a)} → ${term(p, "x")} = ${num(r * a - q)} → x = ${num(x)}.`,
    };
  }

  // a(x + b) = cx + d
  const a = randInt(2, 6);
  const c = generateUntil(
    () => randInt(1, 9),
    (n) => n !== a
  );
  const b = nonZero(-6, 8);
  const d = a * (x + b) - c * x;
  return {
    calculatorAllowed: false,
    promptText: `Solve ${a}(${linear(1, b)}) = ${linear(c, d)}`,
    hintSpoken: `Expand the bracket: ${a} times x and ${a} times ${num(b)}. Then collect the x terms on the side with more x's.`,
    canonicalAnswer: String(x),
    workedSolution: `${linear(a, a * b)} = ${linear(c, d)} → ${term(a - c, "x")} = ${num(d - a * b)} → x = ${num(x)}.`,
  };
};

type Op = "<" | ">" | "≤" | "≥";

const FLIP: Record<Op, Op> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };

function inequalityAnswer(
  op: Op,
  value: number
): Pick<SkillQuestion, "canonicalAnswer" | "answerFormat"> {
  return {
    canonicalAnswer: `x ${op} ${num(value)}`,
    answerFormat: "inequality",
  };
}

export const genInequalities: SkillGenerator = (level) => {
  if (level === 1) {
    const op = pick(["<", ">", "≤", "≥"] as const);
    const a = randInt(2, 8);
    const x = nonZero(-4, 10);
    const b = nonZero(-12, 15);
    const c = a * x + b;
    return {
      calculatorAllowed: false,
      promptText: `Solve ${linear(a, b)} ${op} ${num(c)}`,
      hintSpoken:
        "Solve it just like an equation, keeping the inequality sign where the equals sign would be.",
      ...inequalityAnswer(op, x),
      workedSolution: `${term(a, "x")} ${op} ${num(c - b)} → x ${op} ${num(x)}.`,
    };
  }

  if (level === 2) {
    const op = pick(["<", ">", "≤", "≥"] as const);
    if (pick([true, false])) {
      // Negative x coefficient: dividing by a negative flips the sign.
      const a = randInt(2, 5);
      const x = nonZero(-3, 8);
      const k = randInt(5, 20);
      const c = k - a * x;
      const flipped = FLIP[op];
      return {
        calculatorAllowed: false,
        promptText: `Solve ${k} − ${term(a, "x")} ${op} ${num(c)}`,
        hintSpoken:
          "Careful! When you multiply or divide both sides by a NEGATIVE number, you must flip the inequality sign.",
        ...inequalityAnswer(flipped, x),
        workedSolution: `−${term(a, "x")} ${op} ${num(c - k)}. Divide by −${a} and flip the sign: x ${flipped} ${num(x)}.`,
      };
    }
    const c = randInt(1, 5);
    const a = c + randInt(1, 5);
    const x = nonZero(-4, 9);
    const b = nonZero(-10, 12);
    const d = (a - c) * x + b;
    return {
      calculatorAllowed: false,
      promptText: `Solve ${linear(a, b)} ${op} ${linear(c, d)}`,
      hintSpoken: `Subtract ${term(c, "x")} from both sides so the x terms are only on the left.`,
      ...inequalityAnswer(op, x),
      workedSolution: `${term(a - c, "x")} ${signed(b)} ${op} ${num(d)} → ${term(a - c, "x")} ${op} ${num(d - b)} → x ${op} ${num(x)}.`,
    };
  }

  // Level 3: list the integers that satisfy a double inequality.
  const k = randInt(2, 3);
  const c = nonZero(-5, 5);
  const m1 = randInt(-3, 2);
  const m2 = m1 + randInt(2, 5);
  const E = (n: number) => k * n + c;
  const lowerStrict = pick([true, false]);
  const upperStrict = pick([true, false]);
  const lower = lowerStrict ? E(m1) - randInt(1, k) : E(m1) - randInt(0, k - 1);
  const upper = upperStrict ? E(m2) + randInt(1, k) : E(m2) + randInt(0, k - 1);
  const values: number[] = [];
  for (let n = m1 - 5; n <= m2 + 5; n++) {
    const okLow = lowerStrict ? lower < E(n) : lower <= E(n);
    const okHigh = upperStrict ? E(n) < upper : E(n) <= upper;
    if (okLow && okHigh) {
      values.push(n);
    }
  }
  const expr = linear(k, c, "n");
  const lowSign = lowerStrict ? "<" : "≤";
  const highSign = upperStrict ? "<" : "≤";
  return {
    calculatorAllowed: false,
    promptText: `n is an integer. List ALL the possible values of n such that ${num(lower)} ${lowSign} ${expr} ${highSign} ${num(upper)}. Separate them with commas.`,
    hintSpoken: `Do the same thing to all three parts: subtract ${num(c)}, then divide everything by ${k}. Then list the whole numbers in the range — check whether each end is included.`,
    canonicalAnswer: values.join(", "),
    workedSolution: `${fmt((lower - c) / k)} ${lowSign} n ${highSign} ${fmt((upper - c) / k)}, so n = ${values.map(num).join(", ")}.`,
    answerFormat: "integer-list",
  };
};
