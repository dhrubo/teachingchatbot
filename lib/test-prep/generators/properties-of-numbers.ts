import {
  gcd,
  generateUntil,
  lcm,
  pick,
  randInt,
  shuffle,
  superscript,
} from "../random";
import type { SkillGenerator, SkillQuestion } from "../types";

type PrimePower = [prime: number, power: number];

export function primeFactorise(n: number): PrimePower[] {
  const out: PrimePower[] = [];
  let rest = n;
  for (let p = 2; p * p <= rest; p++) {
    let k = 0;
    while (rest % p === 0) {
      rest /= p;
      k++;
    }
    if (k > 0) {
      out.push([p, k]);
    }
  }
  if (rest > 1) {
    out.push([rest, 1]);
  }
  return out;
}

function indexForm(factors: PrimePower[]): string {
  return factors
    .map(([p, k]) => (k === 1 ? String(p) : `${p}${superscript(k)}`))
    .join(" × ");
}

function expandedForm(factors: PrimePower[]): string {
  return factors
    .flatMap(([p, k]) => Array.from({ length: k }, () => String(p)))
    .join(" × ");
}

function fromPowers(powers: Record<number, number>): PrimePower[] {
  return Object.entries(powers)
    .map(([p, k]) => [Number(p), k] as PrimePower)
    .filter(([, k]) => k > 0)
    .sort((a, b) => a[0] - b[0]);
}

function factorValue(factors: PrimePower[]): number {
  return factors.reduce((acc, [p, k]) => acc * p ** k, 1);
}

const PF_LEVEL_1 = [
  12, 18, 20, 24, 28, 30, 36, 40, 42, 44, 45, 48, 50, 52, 54, 56, 60, 63, 66,
  70, 72, 75, 78, 80, 84, 88, 90, 96, 98, 100,
] as const;
const PF_LEVEL_2 = [
  120, 126, 132, 140, 150, 168, 180, 196, 198, 200, 210, 220, 225, 240, 252,
  264, 270, 280, 300, 308, 315, 324, 330, 350, 360, 378, 392, 396, 420, 450,
] as const;

function primeFactorQuestion(n: number): SkillQuestion {
  const factors = primeFactorise(n);
  const first = factors[0]?.[0] ?? 2;
  return {
    calculatorAllowed: false,
    promptText: `Write ${n} as a product of its prime factors. You may use index form (e.g. 2³ × 5).`,
    hintSpoken: `Start a factor tree: ${n} = ${first} × ${n / first}. Keep splitting each branch until every number at the end is prime, then multiply the primes together.`,
    canonicalAnswer: indexForm(factors),
    workedSolution: `${n} = ${expandedForm(factors)} = ${indexForm(factors)}.`,
    answerFormat: "prime-factors",
  };
}

export const genPrimeFactors: SkillGenerator = (level) => {
  if (level === 1) {
    return primeFactorQuestion(pick(PF_LEVEL_1));
  }
  if (level === 2) {
    return primeFactorQuestion(pick(PF_LEVEL_2));
  }

  // Level 3: either a bigger number, or reuse a given factorisation.
  const base = generateUntil(
    () =>
      fromPowers({
        2: randInt(1, 4),
        3: randInt(0, 3),
        5: randInt(0, 2),
        7: randInt(0, 1),
      }),
    (f) => f.length >= 3 && factorValue(f) >= 300 && factorValue(f) <= 3000
  );
  const n = factorValue(base);

  if (pick([true, false])) {
    return primeFactorQuestion(n);
  }

  const multiplier = pick([2, 3, 5]);
  const target = primeFactorise(n * multiplier);
  return {
    calculatorAllowed: false,
    promptText: `${n} = ${indexForm(base)}. Use this to write ${n * multiplier} as a product of its prime factors in index form.`,
    hintSpoken: `${n * multiplier} is ${n} × ${multiplier}, so take the factorisation you are given and include one extra factor of ${multiplier} — add 1 to its power.`,
    canonicalAnswer: indexForm(target),
    workedSolution: `${n * multiplier} = ${n} × ${multiplier} = ${indexForm(base)} × ${multiplier} = ${indexForm(target)}.`,
    answerFormat: "prime-factors",
  };
};

function coprimePair(): [number, number] {
  return generateUntil(
    () => [randInt(1, 9), randInt(2, 9)] as [number, number],
    ([a, b]) => a !== b && gcd(a, b) === 1
  );
}

function hcfLcmPair(maxValue: number): { a: number; b: number; g: number } {
  return generateUntil(
    () => {
      const g = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15]);
      const [m1, m2] = coprimePair();
      return { a: g * m1, b: g * m2, g };
    },
    ({ a, b }) => a >= 6 && b >= 6 && a <= maxValue && b <= maxValue
  );
}

function sharedPrimesText(a: number, b: number): string {
  return `${a} = ${indexForm(primeFactorise(a))}, ${b} = ${indexForm(primeFactorise(b))}`;
}

export const genHcfLcm: SkillGenerator = (level) => {
  if (level === 1) {
    const { a, b, g } = hcfLcmPair(120);
    return {
      calculatorAllowed: false,
      promptText: `Find the highest common factor (HCF) of ${a} and ${b}.`,
      hintSpoken:
        "Write both numbers as products of prime factors. The HCF is made by multiplying the primes that appear in BOTH lists.",
      canonicalAnswer: String(g),
      workedSolution: `${sharedPrimesText(a, b)}. Multiply the shared primes: HCF = ${g}.`,
    };
  }

  if (level === 2) {
    const { a, b, g } = hcfLcmPair(90);
    const l = lcm(a, b);
    return {
      calculatorAllowed: false,
      promptText: `Find the lowest common multiple (LCM) of ${a} and ${b}.`,
      hintSpoken:
        "Write both numbers as products of primes. The LCM uses every prime that appears, each to its highest power.",
      canonicalAnswer: String(l),
      workedSolution: `${sharedPrimesText(a, b)}. Take each prime to its highest power: LCM = ${indexForm(primeFactorise(l))} = ${l}. (Check: ${a} × ${b} ÷ HCF ${g} = ${l}.)`,
    };
  }

  const variant = pick(["index-form", "buses", "bracelets"] as const);

  if (variant === "index-form") {
    const { A, B } = generateUntil(
      () => ({
        A: fromPowers({
          2: randInt(1, 4),
          3: randInt(0, 2),
          5: randInt(0, 2),
          7: randInt(0, 1),
        }),
        B: fromPowers({
          2: randInt(0, 3),
          3: randInt(1, 3),
          5: randInt(0, 1),
          7: randInt(0, 1),
        }),
      }),
      ({ A, B }) =>
        A.length >= 2 &&
        B.length >= 2 &&
        gcd(factorValue(A), factorValue(B)) > 1 &&
        lcm(factorValue(A), factorValue(B)) <= 20_000 &&
        factorValue(A) !== factorValue(B)
    );
    const a = factorValue(A);
    const b = factorValue(B);
    const askHcf = pick([true, false]);
    const answer = askHcf ? gcd(a, b) : lcm(a, b);
    return {
      calculatorAllowed: false,
      promptText: `A = ${indexForm(A)} and B = ${indexForm(B)}. Find the ${askHcf ? "HCF" : "LCM"} of A and B. Give your answer as an ordinary number.`,
      hintSpoken: askHcf
        ? "For the HCF, take only the primes in both, using the LOWER power of each."
        : "For the LCM, take every prime that appears, using the HIGHER power of each.",
      canonicalAnswer: String(answer),
      workedSolution: `${askHcf ? "HCF" : "LCM"} = ${indexForm(primeFactorise(answer))} = ${answer}.`,
    };
  }

  if (variant === "buses") {
    const [x, y] = generateUntil(
      () =>
        shuffle([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 30]).slice(0, 2),
      (pair) => {
        const [p, q] = pair as [number, number];
        return p % q !== 0 && q % p !== 0 && lcm(p, q) <= 240;
      }
    ) as [number, number];
    const answer = lcm(x, y);
    return {
      calculatorAllowed: false,
      promptText: `A red bus leaves the station every ${x} minutes. A blue bus leaves every ${y} minutes. Both buses leave together at 9 am. How many minutes later will they next leave together?`,
      hintSpoken: `You need the first number that is in both the ${x} times table and the ${y} times table — that's the lowest common multiple.`,
      canonicalAnswer: String(answer),
      unit: "minutes",
      workedSolution: `${sharedPrimesText(x, y)}. LCM = ${answer}, so they leave together again after ${answer} minutes.`,
    };
  }

  const { a, b, g } = hcfLcmPair(96);
  return {
    calculatorAllowed: false,
    promptText: `Mia has ${a} red beads and ${b} blue beads. She makes identical bracelets, using every bead, with the same mix of red and blue on each. What is the greatest number of bracelets she can make?`,
    hintSpoken: `The number of bracelets must divide exactly into both ${a} and ${b}. You want the biggest such number — the highest common factor.`,
    canonicalAnswer: String(g),
    workedSolution: `${sharedPrimesText(a, b)}. HCF = ${g}, so ${g} bracelets, each with ${a / g} red and ${b / g} blue beads.`,
  };
};

const SQUARES = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144] as const;
const NON_SQUARES = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 18, 20] as const;

function rationalOrIrrational(): SkillQuestion {
  const rational = pick([true, false]);
  if (rational) {
    const n = pick(SQUARES);
    return {
      calculatorAllowed: false,
      promptText: `Is √${n} rational or irrational?`,
      hintSpoken: `Can √${n} be written exactly as a fraction (a whole number over a whole number)? Check if ${n} is a square number.`,
      canonicalAnswer: "Rational",
      choices: ["Rational", "Irrational"],
      workedSolution: `√${n} = ${Math.sqrt(n)} = ${Math.sqrt(n)}/1, which is a fraction, so it is rational.`,
      answerFormat: "text",
    };
  }
  const n = pick(NON_SQUARES);
  return {
    calculatorAllowed: false,
    promptText: `Is √${n} rational or irrational?`,
    hintSpoken: `Is ${n} a square number? If not, its square root is a decimal that never ends and never repeats.`,
    canonicalAnswer: "Irrational",
    choices: ["Rational", "Irrational"],
    workedSolution: `${n} is not a square number, so √${n} = ${Math.sqrt(n).toFixed(5)}… never ends or repeats. It cannot be written as a fraction, so it is irrational.`,
    answerFormat: "text",
  };
}

function whichIsInteger(): SkillQuestion {
  const integer = pick([-12, -7, -4, -3, 0, 6, 15]);
  const others = shuffle([
    "2.5",
    "−1.5",
    "3/4",
    `√${pick(NON_SQUARES)}`,
    "0.3",
    "7/2",
  ]).slice(0, 3);
  const display = integer < 0 ? `−${Math.abs(integer)}` : String(integer);
  const choices = shuffle([display, ...others]);
  return {
    calculatorAllowed: false,
    promptText: `Which of these numbers is an integer? ${choices.join(",  ")}`,
    hintSpoken:
      "Integers are whole numbers — positive, negative or zero — with no fraction or decimal part.",
    canonicalAnswer: display,
    acceptedVariants: [String(integer)],
    choices,
    workedSolution: `${display} is a whole number, so it is the integer. The others have a fraction or decimal part (or, like a square root of a non-square, never end).`,
    answerFormat: "text",
  };
}

function whichIsIrrational(): SkillQuestion {
  const irrational = pick([
    `√${pick(NON_SQUARES)}`,
    "π",
    `2 + √${pick([2, 3, 5])}`,
  ]);
  const rationals = shuffle([
    `√${pick(SQUARES)}`,
    `${pick([2, 3, 5])}/${pick([7, 9, 11])}`,
    "0.3̇ (0.333… recurring)",
    String(pick([0.125, 0.75, 1.6, 2.25])),
    `−${pick([4, 8, 13])}`,
  ]).slice(0, 3);
  const choices = shuffle([irrational, ...rationals]);
  return {
    calculatorAllowed: false,
    promptText: `Which ONE of these numbers is irrational? ${choices.join(",  ")}`,
    hintSpoken:
      "A rational number can be written as a fraction. Recurring and terminating decimals are rational. Look for a square root of a non-square number, or pi.",
    canonicalAnswer: irrational,
    choices,
    workedSolution: `${irrational} cannot be written as a fraction — its decimal never ends or repeats. All the others can be written as fractions (recurring decimals count as rational).`,
    answerFormat: "text",
  };
}

function countRationals(): SkillQuestion {
  const pool = shuffle([
    { label: `√${pick(SQUARES)}`, rational: true },
    { label: `√${pick(NON_SQUARES)}`, rational: false },
    { label: "π", rational: false },
    { label: String(pick([3.14, 0.25, 1.5])), rational: true },
    { label: `${pick([2, 5, 7])}/${pick([3, 9, 11])}`, rational: true },
    { label: `−${pick([2, 6, 9])}`, rational: true },
    { label: "0.6̇ (0.666… recurring)", rational: true },
    { label: `√${pick([2, 3, 5])} + 1`, rational: false },
  ]).slice(0, 6);
  const count = pool.filter((x) => x.rational).length;
  return {
    calculatorAllowed: false,
    promptText: `How many of these numbers are rational? ${pool.map((x) => x.label).join(",  ")}`,
    hintSpoken:
      "Go through them one at a time. Integers, fractions, terminating decimals and recurring decimals are all rational. Square roots of non-square numbers and pi are irrational.",
    canonicalAnswer: String(count),
    workedSolution: `Rational: ${
      pool
        .filter((x) => x.rational)
        .map((x) => x.label)
        .join(", ") || "none"
    }. Irrational: ${
      pool
        .filter((x) => !x.rational)
        .map((x) => x.label)
        .join(", ") || "none"
    }. So ${count} are rational.`,
  };
}

function recurringToFraction(): SkillQuestion {
  const digits = pick([
    12, 15, 18, 21, 24, 27, 36, 42, 45, 54, 63, 72, 81,
  ] as const);
  const g = gcd(digits, 99);
  const two = String(digits).padStart(2, "0");
  const fraction = `${digits / g}/${99 / g}`;
  return {
    calculatorAllowed: false,
    promptText: `Write the recurring decimal 0.${two}${two}${two}… (the "${two}" repeats forever) as a fraction in its simplest form.`,
    hintSpoken: `Let x equal 0.${two} recurring. Multiply by 100 so the repeating part lines up, then subtract x from 100x.`,
    canonicalAnswer: fraction,
    workedSolution: `x = 0.${two}${two}…, so 100x = ${digits}.${two}${two}…. Subtract: 99x = ${digits}, x = ${digits}/99 = ${fraction}.`,
    answerFormat: "fraction",
  };
}

function productOfSurds(): SkillQuestion {
  const rational = pick([true, false]);
  const [a, b] = rational
    ? pick([
        [2, 8],
        [3, 12],
        [2, 18],
        [5, 20],
        [3, 27],
        [6, 24],
      ] as const)
    : pick([
        [2, 3],
        [2, 5],
        [3, 5],
        [2, 7],
        [3, 6],
        [5, 6],
      ] as const);
  const product = a * b;
  return {
    calculatorAllowed: false,
    promptText: `Is √${a} × √${b} rational or irrational?`,
    hintSpoken: `√${a} × √${b} = √(${a} × ${b}). Work out ${a} × ${b} and check whether it is a square number.`,
    canonicalAnswer: rational ? "Rational" : "Irrational",
    choices: ["Rational", "Irrational"],
    workedSolution: rational
      ? `√${a} × √${b} = √${product} = ${Math.sqrt(product)}, a whole number, so it is rational.`
      : `√${a} × √${b} = √${product}. ${product} is not a square number, so the answer is irrational.`,
    answerFormat: "text",
  };
}

export const genNumberTypes: SkillGenerator = (level) => {
  if (level === 1) {
    return pick([rationalOrIrrational, whichIsInteger])();
  }
  if (level === 2) {
    return pick([whichIsIrrational, countRationals])();
  }
  return pick([recurringToFraction, productOfSurds])();
};
