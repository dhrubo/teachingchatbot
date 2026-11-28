import { fmt, generateUntil, hasAtMostDp, pick, randInt } from "../random";
import type { SkillGenerator } from "../types";

const SHAPES = [
  "rectangles",
  "triangles",
  "pentagons",
  "photo frames",
] as const;

export const genSimilarArea: SkillGenerator = (level) => {
  if (level === 1) {
    const { small, k, other } = generateUntil(
      () => ({
        small: randInt(2, 9),
        k: pick([2, 3, 4, 1.5, 2.5]),
        other: randInt(2, 12),
      }),
      ({ small, k, other }) =>
        hasAtMostDp(small * k, 1) &&
        hasAtMostDp(other * k, 1) &&
        small !== other
    );
    const shape = pick(SHAPES);
    return {
      calculatorAllowed: true,
      promptText: `Two ${shape} are similar. A side of ${small} cm on the smaller shape matches a side of ${fmt(small * k)} cm on the larger shape. Another side on the smaller shape is ${other} cm. How long is the matching side on the larger shape?`,
      hintSpoken: `Find the length scale factor first: ${fmt(small * k)} ÷ ${small}. Then multiply.`,
      canonicalAnswer: fmt(other * k),
      unit: "cm",
      workedSolution: `Scale factor = ${fmt(small * k)} ÷ ${small} = ${fmt(k)}. ${other} × ${fmt(k)} = ${fmt(other * k)} cm.`,
    };
  }

  if (level === 2) {
    const { side, k, area } = generateUntil(
      () => ({
        side: randInt(2, 8),
        k: pick([2, 3, 4, 1.5, 2.5]),
        area: randInt(4, 30),
      }),
      ({ side, k, area }) =>
        hasAtMostDp(side * k, 1) && hasAtMostDp(area * k * k, 1)
    );
    const shape = pick(SHAPES);
    return {
      calculatorAllowed: true,
      promptText: `Two ${shape}, A and B, are similar. A side of length ${side} cm on A matches a side of ${fmt(side * k)} cm on B. The area of A is ${area} cm². Work out the area of B.`,
      hintSpoken: `The length scale factor is ${fmt(k)}. Areas grow by the scale factor SQUARED, so multiply the area by ${fmt(k)}².`,
      canonicalAnswer: fmt(area * k * k),
      unit: "cm²",
      workedSolution: `Length scale factor = ${fmt(side * k)} ÷ ${side} = ${fmt(k)}. Area scale factor = ${fmt(k)}² = ${fmt(k * k)}. Area of B = ${area} × ${fmt(k * k)} = ${fmt(area * k * k)} cm².`,
    };
  }

  if (pick([true, false])) {
    const { k, a1, side } = generateUntil(
      () => ({
        k: pick([2, 3, 4, 1.5, 2.5]),
        a1: randInt(4, 24),
        side: randInt(2, 10),
      }),
      ({ k, a1, side }) =>
        hasAtMostDp(a1 * k * k, 1) && hasAtMostDp(side * k, 1)
    );
    const a2 = a1 * k * k;
    return {
      calculatorAllowed: true,
      promptText: `Two similar shapes have areas of ${a1} cm² and ${fmt(a2)} cm². A side on the smaller shape is ${side} cm long. Work out the length of the matching side on the larger shape.`,
      hintSpoken: `Area scale factor = ${fmt(a2)} ÷ ${a1}. The LENGTH scale factor is the square root of that.`,
      canonicalAnswer: fmt(side * k),
      unit: "cm",
      workedSolution: `Area scale factor = ${fmt(a2)} ÷ ${a1} = ${fmt(k * k)}. Length scale factor = √${fmt(k * k)} = ${fmt(k)}. ${side} × ${fmt(k)} = ${fmt(side * k)} cm.`,
    };
  }

  const k = pick([2, 3, 4, 5]);
  const small = randInt(2, 9);
  return {
    calculatorAllowed: false,
    promptText: `Shape B is an enlargement of shape A. The area of B is ${k * k} times the area of A. A side on B is ${small * k} cm long. Work out the length of the matching side on A.`,
    hintSpoken: `If the area is ${k * k} times bigger, the lengths are √${k * k} = ${k} times bigger. So divide by ${k}.`,
    canonicalAnswer: String(small),
    unit: "cm",
    workedSolution: `Area scale factor ${k * k} → length scale factor √${k * k} = ${k}. ${small * k} ÷ ${k} = ${small} cm.`,
  };
};
