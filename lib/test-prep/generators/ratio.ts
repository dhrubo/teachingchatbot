import {
  fmt,
  gcd,
  generateUntil,
  hasAtMostDp,
  lcm,
  pick,
  randInt,
} from "../random";
import type { SkillGenerator } from "../types";

function simplify(parts: number[]): number[] {
  const g = parts.reduce((acc, p) => gcd(acc, p), 0);
  return parts.map((p) => p / g);
}

function ratioText(parts: number[]): string {
  return parts.map((p) => fmt(p)).join(" : ");
}

function ratioAnswer(parts: number[]): string {
  return parts.map((p) => fmt(p)).join(":");
}

function coprimeParts(count: 2 | 3): number[] {
  return generateUntil(
    () => Array.from({ length: count }, () => randInt(1, 9)),
    (parts) =>
      new Set(parts).size === parts.length &&
      parts.reduce((acc, p) => gcd(acc, p), 0) === 1
  );
}

type UnitPair = {
  small: string;
  big: string;
  factor: number;
  bigPrefix?: string;
  smallSuffix: string;
  bigSuffix: string;
};

const UNIT_PAIRS: readonly UnitPair[] = [
  { small: "cm", big: "m", factor: 100, smallSuffix: " cm", bigSuffix: " m" },
  { small: "g", big: "kg", factor: 1000, smallSuffix: " g", bigSuffix: " kg" },
  {
    small: "ml",
    big: "litres",
    factor: 1000,
    smallSuffix: " ml",
    bigSuffix: " litres",
  },
  {
    small: "pence",
    big: "pounds",
    factor: 100,
    bigPrefix: "£",
    smallSuffix: "p",
    bigSuffix: "",
  },
  {
    small: "minutes",
    big: "hours",
    factor: 60,
    smallSuffix: " minutes",
    bigSuffix: " hours",
  },
];

function bigLabel(pair: UnitPair, value: number): string {
  const shown =
    pair.bigPrefix === "£" && !Number.isInteger(value)
      ? value.toFixed(2)
      : fmt(value);
  const suffix =
    value === 1 && pair.bigSuffix.endsWith("s")
      ? pair.bigSuffix.slice(0, -1)
      : pair.bigSuffix;
  return `${pair.bigPrefix ?? ""}${shown}${suffix}`;
}

export const genRatioSimplify: SkillGenerator = (level) => {
  if (level === 1) {
    const parts = coprimeParts(2);
    const g = randInt(2, 12);
    const given = parts.map((p) => p * g);
    return {
      calculatorAllowed: false,
      promptText: `Simplify the ratio ${ratioText(given)} fully.`,
      hintSpoken: `Find the highest common factor of ${given[0]} and ${given[1]}, then divide both parts by it.`,
      canonicalAnswer: ratioAnswer(parts),
      workedSolution: `HCF of ${given.join(" and ")} is ${g}. Divide both parts by ${g}: ${ratioText(parts)}.`,
      answerFormat: "ratio",
    };
  }

  if (level === 2) {
    if (pick([true, false])) {
      const parts = coprimeParts(3);
      const g = randInt(2, 8);
      const given = parts.map((p) => p * g);
      return {
        calculatorAllowed: false,
        promptText: `Simplify the ratio ${ratioText(given)} fully.`,
        hintSpoken:
          "Find a number that divides into all three parts, and keep dividing until nothing else goes into all of them.",
        canonicalAnswer: ratioAnswer(parts),
        workedSolution: `Every part divides by ${g}: ${ratioText(given)} = ${ratioText(parts)}.`,
        answerFormat: "ratio",
      };
    }

    const { pair, smallValue, bigValue } = generateUntil(
      () => {
        const p = pick(UNIT_PAIRS);
        return {
          pair: p,
          smallValue: pick([10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 80, 90]),
          bigValue: pick([1, 2, 3, 4, 5]),
        };
      },
      ({ pair: p, smallValue: s, bigValue: b }) =>
        s < b * p.factor && simplify([s, b * p.factor])[0] !== s
    );
    const converted = bigValue * pair.factor;
    const parts = simplify([smallValue, converted]);
    return {
      calculatorAllowed: false,
      promptText: `Write ${smallValue}${pair.smallSuffix} : ${bigLabel(pair, bigValue)} as a ratio in its simplest form.`,
      hintSpoken: `The units must match first. Change ${bigLabel(pair, bigValue)} into ${pair.small}, then simplify.`,
      canonicalAnswer: ratioAnswer(parts),
      workedSolution: `${bigLabel(pair, bigValue)} = ${converted}${pair.smallSuffix}. ${smallValue} : ${converted} = ${ratioText(parts)}.`,
      answerFormat: "ratio",
    };
  }

  // Level 3: decimal ratios.
  const parts = coprimeParts(2);
  const scale = pick([10, 100]);
  const g = generateUntil(
    () => randInt(2, 9),
    (k) => parts.some((p) => (p * k) % scale !== 0)
  );
  const given = parts.map((p) => (p * g) / scale);
  return {
    calculatorAllowed: false,
    promptText: `Simplify the ratio ${ratioText(given)} fully. Give your answer using whole numbers.`,
    hintSpoken: `Multiply both parts by ${scale} to clear the decimals, then simplify the whole-number ratio.`,
    canonicalAnswer: ratioAnswer(parts),
    workedSolution: `× ${scale}: ${ratioText(given.map((v) => v * scale))}. Divide by ${g}: ${ratioText(parts)}.`,
    answerFormat: "ratio",
  };
};

export const genRatioOneToN: SkillGenerator = (level) => {
  if (level === 1) {
    const a = randInt(2, 12);
    const k = randInt(2, 9);
    return {
      calculatorAllowed: false,
      promptText: `Write ${a} : ${a * k} in the form 1 : n.`,
      hintSpoken: `To make the first part 1, divide BOTH parts by ${a}.`,
      canonicalAnswer: `1:${k}`,
      acceptedVariants: [String(k)],
      workedSolution: `${a} ÷ ${a} = 1 and ${a * k} ÷ ${a} = ${k}, so 1 : ${k}.`,
      answerFormat: "ratio",
    };
  }

  if (level === 2) {
    const { a, n } = generateUntil(
      () => ({
        a: pick([2, 4, 5, 8, 10, 16, 20, 25, 40]),
        n: pick([0.5, 0.25, 0.75, 1.5, 2.5, 3.5, 1.25, 2.4, 1.6, 0.8, 1.2]),
      }),
      ({ a, n }) => Number.isInteger(a * n) && a * n !== a
    );
    const b = a * n;
    return {
      calculatorAllowed: true,
      promptText: `Write ${a} : ${fmt(b)} in the form 1 : n.`,
      hintSpoken: `Divide both parts by ${a}. The n part does not have to be a whole number.`,
      canonicalAnswer: `1:${fmt(n)}`,
      acceptedVariants: [fmt(n)],
      workedSolution: `${a} ÷ ${a} = 1 and ${fmt(b)} ÷ ${a} = ${fmt(n)}, so 1 : ${fmt(n)}.`,
      answerFormat: "ratio",
    };
  }

  const { pair, smallValue, bigValue } = generateUntil(
    () => ({
      pair: pick(UNIT_PAIRS.filter((p) => p.small !== "minutes")),
      smallValue: pick([20, 25, 40, 50, 75, 80, 200, 250, 400, 500]),
      bigValue: pick([1, 1.5, 2, 3, 4, 5, 6]),
    }),
    ({ pair: p, smallValue: s, bigValue: b }) => {
      const n = (b * p.factor) / s;
      return n > 1 && n < 200 && hasAtMostDp(n, 2);
    }
  );
  const converted = bigValue * pair.factor;
  const n = converted / smallValue;
  return {
    calculatorAllowed: true,
    promptText: `Write ${smallValue}${pair.smallSuffix} : ${bigLabel(pair, bigValue)} in the form 1 : n.`,
    hintSpoken: `Change ${bigLabel(pair, bigValue)} into ${pair.small} first, then divide both parts by ${smallValue}.`,
    canonicalAnswer: `1:${fmt(n)}`,
    acceptedVariants: [fmt(n)],
    workedSolution: `${bigLabel(pair, bigValue)} = ${fmt(converted)}${pair.smallSuffix}. ${smallValue} : ${fmt(converted)} → divide by ${smallValue} → 1 : ${fmt(n)}.`,
    answerFormat: "ratio",
  };
};

const FRACTIONS: readonly [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
  [1, 6],
  [5, 6],
  [3, 8],
  [5, 8],
];

export const genRatioMToN: SkillGenerator = (level) => {
  if (level === 1) {
    const parts = coprimeParts(2);
    const k = randInt(2, 9);
    const [first, second] = pick([
      ["boys", "girls"],
      ["cats", "dogs"],
      ["red cars", "blue cars"],
      ["adults", "children"],
    ] as const);
    const counts = parts.map((p) => p * k);
    return {
      calculatorAllowed: false,
      promptText: `In a group there are ${counts[0]} ${first} and ${counts[1]} ${second}. Write the ratio of ${first} to ${second} in the form m : n, in its simplest form.`,
      hintSpoken: `Write ${first} first: ${counts[0]} : ${counts[1]}. Then divide both parts by their highest common factor.`,
      canonicalAnswer: ratioAnswer(parts),
      workedSolution: `${first} : ${second} = ${counts[0]} : ${counts[1]} = ${ratioText(parts)} (÷ ${k}).`,
      answerFormat: "ratio",
    };
  }

  if (level === 2) {
    const [p, q] = pick(FRACTIONS.filter(([a, b]) => b - a !== a));
    const askRedFirst = pick([true, false]);
    const red = p;
    const blue = q - p;
    const parts = askRedFirst ? [red, blue] : [blue, red];
    return {
      calculatorAllowed: false,
      promptText: `${p}/${q} of the counters in a bag are red and the rest are blue. Write the ratio ${askRedFirst ? "red : blue" : "blue : red"} in the form m : n.`,
      hintSpoken: `Imagine ${q} counters: ${p} are red, so how many are blue? Then write them in the order the question asks.`,
      canonicalAnswer: ratioAnswer(parts),
      workedSolution: `Out of every ${q} counters, ${red} are red and ${q} − ${red} = ${blue} are blue. ${askRedFirst ? "red : blue" : "blue : red"} = ${ratioText(parts)}.`,
      answerFormat: "ratio",
    };
  }

  if (pick([true, false])) {
    const [[a, b], [c, d]] = generateUntil(
      () => [pick(FRACTIONS), pick(FRACTIONS)] as const,
      ([x, y]) => x[0] * y[1] !== y[0] * x[1]
    );
    const l = lcm(b, d);
    const raw = [(a * l) / b, (c * l) / d];
    const parts = simplify(raw);
    return {
      calculatorAllowed: false,
      promptText: `Write ${a}/${b} : ${c}/${d} in the form m : n, where m and n are whole numbers in their simplest form.`,
      hintSpoken: `Multiply both fractions by ${l}, the lowest common multiple of ${b} and ${d}, to clear the fractions.`,
      canonicalAnswer: ratioAnswer(parts),
      workedSolution: `× ${l}: ${ratioText(raw)}${raw[0] === parts[0] ? "" : ` = ${ratioText(parts)}`}.`,
      answerFormat: "ratio",
    };
  }

  // a : b and b : c -> a : c
  const [p1, p2] = coprimeParts(2);
  const [q1, q2] = coprimeParts(2);
  const common = lcm(p2 as number, q1 as number);
  const a = ((p1 as number) * common) / (p2 as number);
  const c = ((q2 as number) * common) / (q1 as number);
  const parts = simplify([a, c]);
  return {
    calculatorAllowed: false,
    promptText: `a : b = ${p1} : ${p2} and b : c = ${q1} : ${q2}. Find a : c in the form m : n.`,
    hintSpoken: `Make the b parts the same. Scale both ratios so b becomes ${common}.`,
    canonicalAnswer: ratioAnswer(parts),
    workedSolution: `a : b = ${fmt(a)} : ${common} and b : c = ${common} : ${fmt(c)}, so a : b : c = ${fmt(a)} : ${common} : ${fmt(c)} and a : c = ${ratioText(parts)}.`,
    answerFormat: "ratio",
  };
};

const SHARE_CONTEXTS = [
  { names: ["Ali", "Ben"], item: "sweets", money: false },
  { names: ["Priya", "Tom"], item: "football stickers", money: false },
  { names: ["Zara", "Leo"], item: "money", money: true },
  { names: ["Sam", "Ava"], item: "money", money: true },
] as const;

function amount(value: number, isMoney: boolean): string {
  return isMoney ? `£${value}` : String(value);
}

export const genRatioMoreThan: SkillGenerator = (level) => {
  if (level === 3) {
    const parts = generateUntil(
      () => [randInt(1, 6), randInt(2, 7), randInt(3, 9)],
      ([a, b, c]) =>
        (c as number) > (a as number) && new Set([a, b, c]).size === 3
    );
    const [a, b, c] = parts as [number, number, number];
    const unit = randInt(3, 15);
    const diff = (c - a) * unit;
    return {
      calculatorAllowed: false,
      promptText: `Amy, Ben and Cal share some money in the ratio ${a} : ${b} : ${c}. Cal gets £${diff} more than Amy. How much money does Ben get?`,
      hintSpoken: `Cal has ${c} parts and Amy has ${a} parts, so the difference is ${c - a} parts. Find what one part is worth first.`,
      canonicalAnswer: String(b * unit),
      unit: "£",
      workedSolution: `Difference = ${c} − ${a} = ${c - a} parts = £${diff}, so 1 part = £${diff} ÷ ${c - a} = £${unit}. Ben gets ${b} × £${unit} = £${b * unit}.`,
    };
  }

  const ctx = pick(SHARE_CONTEXTS);
  const [p, q] = generateUntil(
    () => [randInt(1, 7), randInt(2, 9)] as [number, number],
    ([x, y]) => y > x && gcd(x, y) === 1
  );
  const unit = randInt(2, 12) * (ctx.money ? 5 : 1);
  const diff = (q - p) * unit;
  const [first, second] = ctx.names;
  const thing = ctx.money ? "money" : ctx.item;

  if (level === 1) {
    return {
      calculatorAllowed: false,
      promptText: `${first} and ${second} share some ${thing} in the ratio ${p} : ${q}. ${second} gets ${amount(diff, ctx.money)} more than ${first}. How ${ctx.money ? "much money" : `many ${ctx.item}`} does ${first} get?`,
      hintSpoken: `${second} has ${q - p} more parts than ${first}. Those ${q - p} parts are worth ${amount(diff, ctx.money)}. Find one part first.`,
      canonicalAnswer: String(p * unit),
      unit: ctx.money ? "£" : undefined,
      workedSolution: `${q} − ${p} = ${q - p} parts = ${amount(diff, ctx.money)}, so 1 part = ${amount(unit, ctx.money)}. ${first} gets ${p} × ${amount(unit, ctx.money)} = ${amount(p * unit, ctx.money)}.`,
    };
  }

  return {
    calculatorAllowed: false,
    promptText: `${first} and ${second} share some ${thing} in the ratio ${p} : ${q}. ${second} gets ${amount(diff, ctx.money)} more than ${first}. How ${ctx.money ? "much money" : `many ${ctx.item}`} is there altogether?`,
    hintSpoken: `The difference is ${q - p} parts. Work out one part, then multiply by the total number of parts, ${p + q}.`,
    canonicalAnswer: String((p + q) * unit),
    unit: ctx.money ? "£" : undefined,
    workedSolution: `${q - p} parts = ${amount(diff, ctx.money)}, so 1 part = ${amount(unit, ctx.money)}. Total = ${p + q} parts = ${amount((p + q) * unit, ctx.money)}.`,
  };
};
