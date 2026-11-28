import {
  fmt,
  generateUntil,
  hasAtMostDp,
  money,
  pence,
  pick,
  randInt,
  roundTo,
} from "../random";
import type { SkillGenerator } from "../types";

function multiplier(ratePercent: number, increase: boolean): number {
  return roundTo(1 + ((increase ? 1 : -1) * ratePercent) / 100, 6);
}

export const genPercentIncreaseDecrease: SkillGenerator = (level) => {
  if (level === 1) {
    const { a, r, increase } = generateUntil(
      () => ({
        a: pick([20, 40, 60, 80, 120, 150, 200, 240, 300, 360]),
        r: pick([5, 10, 15, 20, 25, 30, 50]),
        increase: pick([true, false]),
      }),
      ({ a, r }) => hasAtMostDp((a * r) / 100, 2)
    );
    const change = (a * r) / 100;
    const result = increase ? a + change : a - change;
    return {
      calculatorAllowed: false,
      promptText: `${increase ? "Increase" : "Decrease"} £${a} by ${r}%.`,
      hintSpoken: `Find ${r}% of £${a} first (10% is £${fmt(a / 10)}), then ${increase ? "add it on" : "take it away"}.`,
      canonicalAnswer: money(result),
      unit: "£",
      workedSolution: `${r}% of £${a} = £${money(change)}. £${a} ${increase ? "+" : "−"} £${money(change)} = £${money(result)}.`,
    };
  }

  if (level === 2) {
    const a = pick([85, 150, 240, 320, 480, 650, 725]);
    const r = pick([3, 8, 12, 17, 35, 45]);
    const increase = pick([true, false]);
    const m = multiplier(r, increase);
    const result = roundTo(a * m, 2);
    return {
      calculatorAllowed: true,
      promptText: `${increase ? "Increase" : "Decrease"} ${a} kg by ${r}%.`,
      hintSpoken: `Use a multiplier: ${increase ? `100% + ${r}%` : `100% − ${r}%`} = ${fmt(m * 100)}%, which is ${fmt(m)} as a decimal. Multiply ${a} by it.`,
      canonicalAnswer: fmt(result),
      unit: "kg",
      workedSolution: `Multiplier = ${fmt(m)}. ${a} × ${fmt(m)} = ${fmt(result)} kg.`,
    };
  }

  if (pick([true, false])) {
    const r = pick([3, 7, 0.5, 2.5, 12.5, 17.5, 115, 150]);
    const increase = r > 100 ? true : pick([true, false]);
    const m = multiplier(r, increase);
    return {
      calculatorAllowed: false,
      promptText: `Write down the single decimal multiplier that ${increase ? "increases" : "decreases"} an amount by ${fmt(r)}%.`,
      hintSpoken: `Start from 100%. ${increase ? "Add" : "Subtract"} ${fmt(r)}%, then divide by 100 to make it a decimal.`,
      canonicalAnswer: fmt(m),
      workedSolution: `100% ${increase ? "+" : "−"} ${fmt(r)}% = ${fmt(m * 100)}% = ${fmt(m)}.`,
    };
  }

  const price = pick([64, 96, 180, 248, 320, 459, 899]);
  const r = pick([12.5, 17.5, 22.5, 7.5]);
  const m = multiplier(r, false);
  const result = roundTo(price * m, 2);
  return {
    calculatorAllowed: true,
    promptText: `A TV costs £${price}. In a sale the price is reduced by ${fmt(r)}%. Work out the sale price. Give your answer to the nearest penny.`,
    hintSpoken: `The sale price is ${fmt(100 - r)}% of the original. Multiply £${price} by ${fmt(m)}.`,
    canonicalAnswer: money(result),
    unit: "£",
    workedSolution: `£${price} × ${fmt(m)} = £${money(result)}.`,
  };
};

export const genPercentChange: SkillGenerator = (level) => {
  if (level === 1) {
    const { o, r } = generateUntil(
      () => ({
        o: pick([20, 40, 50, 80, 120, 200, 250]),
        r: pick([5, 10, 15, 20, 25, 30, 40, 60]),
      }),
      ({ o, r }) => Number.isInteger((o * (100 + r)) / 100)
    );
    const n = (o * (100 + r)) / 100;
    return {
      calculatorAllowed: false,
      promptText: `The price of a game rises from £${o} to £${n}. Work out the percentage increase.`,
      hintSpoken: `Percentage change = change ÷ original × 100. The change is £${n - o} and the original is £${o}.`,
      canonicalAnswer: String(r),
      unit: "%",
      workedSolution: `Change = £${n} − £${o} = £${n - o}. £${n - o} ÷ £${o} × 100 = ${r}%.`,
    };
  }

  if (level === 2) {
    const { o, r } = generateUntil(
      () => ({
        o: pick([2500, 5000, 8500, 12_000, 16_000, 24_000]),
        r: pick([12, 15, 18, 22, 35, 8]),
      }),
      ({ o, r }) => Number.isInteger((o * (100 - r)) / 100)
    );
    const n = (o * (100 - r)) / 100;
    return {
      calculatorAllowed: true,
      promptText: `The value of a car falls from £${o} to £${n}. Work out the percentage decrease.`,
      hintSpoken:
        "Find the decrease, then divide by the ORIGINAL value (not the new one) and multiply by 100.",
      canonicalAnswer: String(r),
      unit: "%",
      workedSolution: `Decrease = £${o} − £${n} = £${o - n}. £${o - n} ÷ £${o} × 100 = ${r}%.`,
    };
  }

  const { cost, sale } = generateUntil(
    () => ({
      cost: pick([120, 160, 240, 250, 360, 480]),
      sale: randInt(130, 640),
    }),
    ({ cost, sale }) =>
      sale !== cost &&
      Math.abs(sale - cost) / cost <= 0.6 &&
      !hasAtMostDp(((sale - cost) / cost) * 100, 0)
  );
  const profit = sale > cost;
  const pct = (Math.abs(sale - cost) / cost) * 100;
  const answer = fmt(roundTo(pct, 1));
  return {
    calculatorAllowed: true,
    promptText: `Jo buys a bike for £${cost} and sells it for £${sale}. Work out her percentage ${profit ? "profit" : "loss"}. Give your answer to 1 decimal place.`,
    hintSpoken: `${profit ? "Profit" : "Loss"} is £${Math.abs(sale - cost)}. Divide by what Jo PAID, £${cost}, then multiply by 100.`,
    canonicalAnswer: answer,
    acceptedVariants: [fmt(roundTo(pct, 2))],
    unit: "%",
    workedSolution: `${profit ? "Profit" : "Loss"} = £${Math.abs(sale - cost)}. £${Math.abs(sale - cost)} ÷ £${cost} × 100 = ${fmt(roundTo(pct, 3))}… ≈ ${answer}%.`,
  };
};

export const genReversePercent: SkillGenerator = (level) => {
  if (level === 1) {
    const { orig, r } = generateUntil(
      () => ({
        orig: pick([40, 60, 80, 120, 160, 200, 240, 300]),
        r: pick([10, 20, 25, 50]),
      }),
      ({ orig, r }) => Number.isInteger((orig * (100 - r)) / 100)
    );
    const sale = (orig * (100 - r)) / 100;
    return {
      calculatorAllowed: false,
      promptText: `In a ${r}% off sale, a coat costs £${sale}. What was the original price?`,
      hintSpoken: `£${sale} is ${100 - r}% of the original price, NOT 100%. Find 1% (or 10%) first, then scale up to 100%.`,
      canonicalAnswer: String(orig),
      unit: "£",
      workedSolution: `${100 - r}% = £${sale}, so 1% = £${fmt(sale / (100 - r))} and 100% = £${orig}.`,
    };
  }

  if (level === 2) {
    const orig = pick([200, 250, 300, 360, 400, 450, 500, 600]);
    const r = pick([4, 5, 8, 10, 15, 20, 25]);
    const raised = roundTo((orig * (100 + r)) / 100, 2);
    return {
      calculatorAllowed: true,
      promptText: `After a ${r}% pay rise, Sam earns £${money(raised)} per week. How much did Sam earn per week before the rise?`,
      hintSpoken: `£${money(raised)} is ${100 + r}% of the old pay. Divide by the multiplier ${fmt(multiplier(r, true))} — don't just take ${r}% off!`,
      canonicalAnswer: String(orig),
      unit: "£",
      workedSolution: `Old pay × ${fmt(multiplier(r, true))} = £${money(raised)}, so old pay = £${money(raised)} ÷ ${fmt(multiplier(r, true))} = £${orig}.`,
    };
  }

  if (pick([true, false])) {
    const before = pick([45, 60, 90, 120, 150, 240, 375]);
    const withVat = roundTo(before * 1.2, 2);
    const vat = roundTo(withVat - before, 2);
    return {
      calculatorAllowed: true,
      promptText: `The price of a pair of headphones is £${money(withVat)}. This includes VAT at 20%. How much of the price is VAT?`,
      hintSpoken: `£${money(withVat)} is 120% of the price before VAT. Find the price before VAT first, then subtract.`,
      canonicalAnswer: money(vat),
      unit: "£",
      workedSolution: `Price before VAT = £${money(withVat)} ÷ 1.2 = £${before}. VAT = £${money(withVat)} − £${before} = £${money(vat)}.`,
    };
  }

  const { before, r } = generateUntil(
    () => ({
      before: pick([4000, 6000, 8000, 12_000, 15_000, 20_000]),
      r: pick([5, 12, 15, 25, 35]),
    }),
    ({ before, r }) => Number.isInteger((before * (100 - r)) / 100)
  );
  const after = (before * (100 - r)) / 100;
  return {
    calculatorAllowed: true,
    promptText: `The population of a town fell by ${r}%. It is now ${after}. What was the population before the fall?`,
    hintSpoken: `${after} is ${100 - r}% of the old population. Divide by ${fmt(multiplier(r, false))}.`,
    canonicalAnswer: String(before),
    workedSolution: `${after} ÷ ${fmt(multiplier(r, false))} = ${before}.`,
  };
};

export const genPercentProblems: SkillGenerator = (level) => {
  if (level === 1) {
    const { a, b } = generateUntil(
      () => {
        const total = pick([20, 25, 40, 50, 80, 200]);
        return { a: randInt(1, total - 1), b: total };
      },
      ({ a, b }) => hasAtMostDp((a / b) * 100, 1)
    );
    const pct = fmt((a / b) * 100);
    return {
      calculatorAllowed: false,
      promptText: `Lily scored ${a} out of ${b} in a test. Write her score as a percentage.`,
      hintSpoken: `Write it as a fraction, ${a} over ${b}, then make the denominator 100 — or divide and multiply by 100.`,
      canonicalAnswer: pct,
      unit: "%",
      workedSolution: `${a}/${b} × 100 = ${pct}%.`,
    };
  }

  if (level === 2) {
    const { n, r } = generateUntil(
      () => ({
        n: pick([180, 240, 300, 360, 420, 480]),
        r: pick([15, 20, 25, 35, 40, 45, 65]),
      }),
      ({ n, r }) => Number.isInteger((n * r) / 100)
    );
    const walk = (n * r) / 100;
    return {
      calculatorAllowed: false,
      promptText: `There are ${n} students in Year 9. ${r}% of them walk to school. How many students do NOT walk to school?`,
      hintSpoken: `Either find ${r}% of ${n} and subtract it, or find ${100 - r}% of ${n} directly.`,
      canonicalAnswer: String(n - walk),
      workedSolution: `${r}% of ${n} = ${walk} walk. ${n} − ${walk} = ${n - walk} do not walk (that's ${100 - r}% of ${n}).`,
    };
  }

  if (pick([true, false])) {
    const r = pick([10, 20, 25, 30, 50]);
    const overall = fmt((r * r) / 100);
    return {
      calculatorAllowed: true,
      promptText: `A shop increases the price of a jacket by ${r}%. Later it reduces the new price by ${r}%. Work out the overall percentage DECREASE from the original price.`,
      hintSpoken: `Try it with an original price of £100. Increase by ${r}%, then decrease that new price by ${r}%.`,
      canonicalAnswer: overall,
      unit: "%",
      workedSolution: `£100 → × ${fmt(1 + r / 100)} = £${fmt(100 + r)} → × ${fmt(1 - r / 100)} = £${fmt(100 - (r * r) / 100)}. That is a ${overall}% decrease overall.`,
    };
  }

  const { p, x, fNum, fDen, y } = generateUntil(
    () => ({
      p: pick([15, 25, 35, 45, 60, 75]),
      x: pick([40, 60, 80, 120, 160]),
      fNum: pick([2, 3, 4]),
      fDen: pick([5, 7, 9]),
      y: pick([35, 45, 63, 70, 81, 90]),
    }),
    ({ p, x, fNum, fDen, y }) =>
      Number.isInteger((p * x) / 100) &&
      Number.isInteger((fNum * y) / fDen) &&
      (p * x) / 100 !== (fNum * y) / fDen
  );
  const first = (p * x) / 100;
  const second = (fNum * y) / fDen;
  return {
    calculatorAllowed: false,
    promptText: `Which is bigger: ${p}% of ${x} or ${fNum}/${fDen} of ${y}? Write down the value of the bigger one.`,
    hintSpoken: `Work out each separately. For the fraction, divide ${y} by ${fDen} and multiply by ${fNum}.`,
    canonicalAnswer: String(Math.max(first, second)),
    workedSolution: `${p}% of ${x} = ${first}. ${fNum}/${fDen} of ${y} = ${second}. The bigger value is ${Math.max(first, second)}.`,
  };
};

export const genRepeatedPercent: SkillGenerator = (level) => {
  if (level === 1) {
    const a = pick([100, 200, 400, 500, 800, 1000]);
    const r1 = pick([10, 20, 50]);
    const r2 = pick([10, 20, 25]);
    const up = pick([true, false]);
    const final = a * multiplier(r1, true) * multiplier(r2, up);
    return {
      calculatorAllowed: true,
      promptText: `A price of £${a} is increased by ${r1}%. The new price is then ${up ? "increased" : "decreased"} by ${r2}%. Work out the final price.`,
      hintSpoken: `Do it in two steps — the second ${r2}% is of the NEW price, not the original £${a}.`,
      canonicalAnswer: money(final),
      unit: "£",
      workedSolution: `£${a} × ${fmt(multiplier(r1, true))} = £${money(a * multiplier(r1, true))}. Then × ${fmt(multiplier(r2, up))} = £${money(final)}.`,
    };
  }

  if (level === 2) {
    const growth = pick([true, false]);
    const start = growth
      ? pick([500, 800, 1200, 2000])
      : pick([9000, 12_000, 15_000, 18_000]);
    const r = growth ? pick([4, 5, 8, 10, 12]) : pick([10, 12, 15, 20]);
    const n = pick([3, 4, 5]);
    const m = multiplier(r, growth);
    const exact = start * m ** n;
    const rounded = Math.round(exact);
    return {
      calculatorAllowed: true,
      promptText: growth
        ? `A colony of ${start} bacteria grows by ${r}% every hour. How many bacteria are there after ${n} hours? Give your answer to the nearest whole number.`
        : `A van is worth £${start}. It loses ${r}% of its value every year. Work out its value after ${n} years, to the nearest pound.`,
      hintSpoken: `Use the multiplier ${fmt(m)} raised to the power ${n}: start × ${fmt(m)}^${n}.`,
      canonicalAnswer: String(rounded),
      acceptedVariants: [pence(exact)],
      unit: growth ? undefined : "£",
      workedSolution: `${growth ? "" : "£"}${start} × ${fmt(m)}^${n} = ${pence(exact)}… ≈ ${growth ? "" : "£"}${rounded}.`,
    };
  }

  if (pick([true, false])) {
    const r1 = pick([10, 20, 25, 50]);
    const r2 = pick([10, 15, 20, 40]);
    const down = pick([true, false]);
    const m = roundTo(multiplier(r1, true) * multiplier(r2, !down), 6);
    return {
      calculatorAllowed: true,
      promptText: `Write down the single decimal multiplier that increases an amount by ${r1}% and then ${down ? "decreases" : "increases"} the result by ${r2}%.`,
      hintSpoken: `Multiply the two separate multipliers together: ${fmt(multiplier(r1, true))} × ${fmt(multiplier(r2, !down))}.`,
      canonicalAnswer: fmt(m),
      workedSolution: `${fmt(multiplier(r1, true))} × ${fmt(multiplier(r2, !down))} = ${fmt(m)}.`,
    };
  }

  const r = pick([10, 20, 30, 50]);
  const overall = fmt((multiplier(r, true) ** 2 - 1) * 100);
  return {
    calculatorAllowed: true,
    promptText: `The number of members in a club increases by ${r}% one year and then by another ${r}% the next year. Work out the overall percentage increase.`,
    hintSpoken: `It is NOT ${2 * r}%. Use multipliers: ${fmt(multiplier(r, true))} × ${fmt(multiplier(r, true))}.`,
    canonicalAnswer: overall,
    unit: "%",
    workedSolution: `${fmt(multiplier(r, true))}² = ${fmt(multiplier(r, true) ** 2)}, which is an increase of ${overall}%.`,
  };
};

export const genSimpleInterest: SkillGenerator = (level) => {
  const p = pick([200, 300, 500, 800, 1000, 1200, 2000, 2500]);
  const r = pick([2, 3, 4, 5, 6]);
  const n = randInt(2, 6);
  const interest = (p * r * n) / 100;

  if (level === 1) {
    return {
      calculatorAllowed: false,
      promptText: `£${p} is invested for ${n} years at ${r}% simple interest per year. How much interest is earned in total?`,
      hintSpoken: `Simple interest is the same every year: ${r}% of £${p} each year, for ${n} years.`,
      canonicalAnswer: money(interest),
      unit: "£",
      workedSolution: `${r}% of £${p} = £${money((p * r) / 100)} per year. × ${n} years = £${money(interest)}.`,
    };
  }

  if (level === 2) {
    return {
      calculatorAllowed: false,
      promptText: `£${p} is put into a savings account paying ${r}% simple interest per year. How much is in the account after ${n} years?`,
      hintSpoken: `Find the interest for one year, multiply by ${n}, then ADD it to the £${p} you started with.`,
      canonicalAnswer: money(p + interest),
      unit: "£",
      workedSolution: `Interest = £${money((p * r) / 100)} × ${n} = £${money(interest)}. Total = £${p} + £${money(interest)} = £${money(p + interest)}.`,
    };
  }

  if (pick([true, false])) {
    return {
      calculatorAllowed: true,
      promptText: `£${p} earns £${money(interest)} simple interest in ${n} years. What is the annual rate of interest?`,
      hintSpoken: `First find the interest for ONE year (£${money(interest)} ÷ ${n}), then write it as a percentage of £${p}.`,
      canonicalAnswer: String(r),
      unit: "%",
      workedSolution: `Interest per year = £${money(interest)} ÷ ${n} = £${money(interest / n)}. £${money(interest / n)} ÷ £${p} × 100 = ${r}%.`,
    };
  }

  return {
    calculatorAllowed: true,
    promptText: `£${p} is invested at ${r}% simple interest per year. How many years will it take to earn £${money(interest)} interest?`,
    hintSpoken: `Work out the interest for one year, then see how many of those make £${money(interest)}.`,
    canonicalAnswer: String(n),
    unit: "years",
    workedSolution: `One year = ${r}% of £${p} = £${money((p * r) / 100)}. £${money(interest)} ÷ £${money((p * r) / 100)} = ${n} years.`,
  };
};

export const genCompoundInterest: SkillGenerator = (level) => {
  if (level === 1) {
    const r = pick([2, 3, 4, 5, 6, 7, 8, 12, 2.5, 3.5]);
    const m = multiplier(r, true);
    return {
      calculatorAllowed: false,
      promptText: `A bank pays ${fmt(r)}% compound interest per year. Write down the decimal multiplier for ONE year.`,
      hintSpoken: `100% + ${fmt(r)}% = ${fmt(100 + r)}%. Divide by 100.`,
      canonicalAnswer: fmt(m),
      workedSolution: `100% + ${fmt(r)}% = ${fmt(100 + r)}% = ${fmt(m)}.`,
    };
  }

  const p = pick([600, 800, 1200, 1500, 2000, 2500, 3000, 5000]);
  const r = pick([2, 3, 4, 5, 6]);
  const n = pick([2, 3, 4, 5]);
  const m = multiplier(r, true);
  const final = p * m ** n;

  if (level === 2) {
    return {
      calculatorAllowed: true,
      promptText: `£${p} is invested at ${r}% compound interest per year. Work out the value of the investment after ${n} years. Give your answer to the nearest penny.`,
      hintSpoken: `Multiply £${p} by ${fmt(m)} raised to the power ${n}.`,
      canonicalAnswer: pence(final),
      unit: "£",
      workedSolution: `£${p} × ${fmt(m)}^${n} = £${pence(final)}.`,
    };
  }

  if (pick([true, false])) {
    const interest = final - p;
    return {
      calculatorAllowed: true,
      promptText: `£${p} is invested at ${r}% compound interest per year for ${n} years. How much INTEREST is earned? Give your answer to the nearest penny.`,
      hintSpoken: `Find the final value first (£${p} × ${fmt(m)}^${n}), then subtract the £${p} you put in.`,
      canonicalAnswer: pence(interest),
      unit: "£",
      workedSolution: `Final = £${pence(final)}. Interest = £${pence(final)} − £${p} = £${pence(interest)}.`,
    };
  }

  const simple = (p * r * n) / 100;
  const diff = final - p - simple;
  return {
    calculatorAllowed: true,
    promptText: `£${p} is invested for ${n} years at ${r}% per year. How much MORE interest is earned with compound interest than with simple interest? Give your answer to the nearest penny.`,
    hintSpoken:
      "Work out both: simple interest is the same every year; compound uses the multiplier to a power. Then find the difference between the two interests.",
    canonicalAnswer: pence(diff),
    unit: "£",
    workedSolution: `Simple = £${money(simple)}. Compound = £${pence(final)} − £${p} = £${pence(final - p)}. Difference = £${pence(diff)}.`,
  };
};
