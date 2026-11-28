import { fmt, generateUntil, hasAtMostDp, pick, randInt } from "../random";
import type { SkillGenerator, SkillQuestion } from "../types";

const NAMES = ["Jo", "Ravi", "Maya", "Kofi", "Ella", "Dan"] as const;

function hoursText(h: number): string {
  return `${fmt(h)} hour${h === 1 ? "" : "s"}`;
}

export const genSdtWorded: SkillGenerator = (level) => {
  if (level === 1) {
    const s = randInt(6, 18) * 5;
    const t = pick([2, 3, 4, 5, 1.5, 2.5]);
    const d = s * t;
    if (!Number.isInteger(d)) {
      return genSdtWorded(1);
    }
    if (pick([true, false])) {
      return {
        calculatorAllowed: false,
        promptText: `A car travels ${d} km in ${hoursText(t)}. Work out its average speed in km/h.`,
        hintSpoken: "Speed = distance ÷ time. Cover S in the D-S-T triangle.",
        canonicalAnswer: String(s),
        unit: "km/h",
        workedSolution: `Speed = ${d} ÷ ${fmt(t)} = ${s} km/h.`,
      };
    }
    return {
      calculatorAllowed: false,
      promptText: `A coach travels at an average speed of ${s} km/h for ${hoursText(t)}. How far does it travel?`,
      hintSpoken: "Distance = speed × time.",
      canonicalAnswer: String(d),
      unit: "km",
      workedSolution: `Distance = ${s} × ${fmt(t)} = ${d} km.`,
    };
  }

  if (level === 2) {
    const { s, m } = generateUntil(
      () => ({
        s: pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60]),
        m: pick([10, 15, 20, 30, 40, 45, 50, 90]),
      }),
      ({ s, m }) => hasAtMostDp((s * m) / 60, 1)
    );
    const d = (s * m) / 60;
    if (pick([true, false])) {
      return {
        calculatorAllowed: true,
        promptText: `A cyclist rides at ${s} km/h for ${m} minutes. How far does she travel?`,
        hintSpoken: `The speed is per HOUR, so change ${m} minutes into hours first: ${m} ÷ 60.`,
        canonicalAnswer: fmt(d),
        unit: "km",
        workedSolution: `${m} minutes = ${fmt(m / 60)} hours. Distance = ${s} × ${fmt(m / 60)} = ${fmt(d)} km.`,
      };
    }
    return {
      calculatorAllowed: true,
      promptText: `How many MINUTES does it take to travel ${fmt(d)} km at ${s} km/h?`,
      hintSpoken:
        "Time = distance ÷ speed gives the answer in hours. Then multiply by 60 to get minutes.",
      canonicalAnswer: String(m),
      unit: "minutes",
      workedSolution: `Time = ${fmt(d)} ÷ ${s} = ${fmt(m / 60)} hours = ${fmt(m / 60)} × 60 = ${m} minutes.`,
    };
  }

  const variant = pick(["average", "ms-to-kmh", "kmh-to-ms"] as const);
  if (variant === "average") {
    const { d1, t1, d2, t2 } = generateUntil(
      () => ({
        d1: randInt(4, 24) * 5,
        t1: pick([1, 1.5, 2, 2.5]),
        d2: randInt(2, 20) * 5,
        t2: pick([0.5, 1, 1.5, 2]),
      }),
      ({ d1, t1, d2, t2 }) => Number.isInteger((d1 + d2) / (t1 + t2))
    );
    const avg = (d1 + d2) / (t1 + t2);
    return {
      calculatorAllowed: true,
      promptText: `Sam drives ${d1} km in ${hoursText(t1)}, then ${d2} km in ${hoursText(t2)}. Work out Sam's average speed for the whole journey in km/h.`,
      hintSpoken:
        "Average speed = TOTAL distance ÷ TOTAL time. Don't just average the two speeds.",
      canonicalAnswer: String(avg),
      unit: "km/h",
      workedSolution: `Total distance = ${d1 + d2} km. Total time = ${fmt(t1 + t2)} hours. ${d1 + d2} ÷ ${fmt(t1 + t2)} = ${avg} km/h.`,
    };
  }
  if (variant === "ms-to-kmh") {
    const v = randInt(2, 30);
    return {
      calculatorAllowed: true,
      promptText: `A runner's speed is ${v} m/s. Write this speed in km/h.`,
      hintSpoken:
        "In one hour there are 3600 seconds, so multiply by 3600 to get metres per hour, then divide by 1000 for kilometres. That's the same as × 3.6.",
      canonicalAnswer: fmt(v * 3.6),
      unit: "km/h",
      workedSolution: `${v} m/s × 3600 = ${v * 3600} m per hour = ${fmt(v * 3.6)} km/h.`,
    };
  }
  const kmh = pick([18, 36, 54, 72, 90, 108, 126, 144]);
  return {
    calculatorAllowed: true,
    promptText: `A train travels at ${kmh} km/h. Write this speed in m/s.`,
    hintSpoken:
      "Change kilometres to metres (× 1000) and hours to seconds (÷ 3600). That's the same as ÷ 3.6.",
    canonicalAnswer: fmt(kmh / 3.6),
    unit: "m/s",
    workedSolution: `${kmh} km/h = ${kmh * 1000} m per 3600 s = ${fmt(kmh / 3.6)} m/s.`,
  };
};

type Journey = {
  name: string;
  t1: number;
  d: number;
  t2: number;
  t3: number;
  s1: number;
  s3: number;
};

function makeJourney(): Journey {
  return generateUntil(
    () => {
      const t1 = pick([20, 30, 40, 60]);
      const s1 = pick([12, 15, 18, 24, 30, 36, 45]);
      const d = (s1 * t1) / 60;
      const t2 = pick([10, 15, 20, 30]);
      const t3 = pick([15, 20, 30, 40, 60]);
      return {
        name: pick(NAMES),
        t1,
        d,
        t2,
        t3,
        s1,
        s3: (d * 60) / t3,
      };
    },
    (j) =>
      Number.isInteger(j.d) &&
      j.d >= 4 &&
      j.d <= 30 &&
      Number.isInteger(j.s3) &&
      j.s3 !== j.s1 &&
      j.t1 + j.t2 + j.t3 <= 150
  );
}

function journeyGraph(j: Journey): NonNullable<SkillQuestion["graph"]> {
  const total = j.t1 + j.t2 + j.t3;
  const yStep = j.d <= 10 ? 1 : j.d <= 20 ? 2 : 5;
  return {
    kind: "distance-time",
    xLabel: "Time (minutes)",
    yLabel: "Distance from home (km)",
    xMax: Math.ceil(total / 10) * 10,
    yMax: Math.ceil(j.d / yStep) * yStep + yStep,
    xStep: 10,
    yStep,
    points: [
      [0, 0],
      [j.t1, j.d],
      [j.t1 + j.t2, j.d],
      [total, 0],
    ],
  };
}

function journeySpeech(j: Journey): string {
  return `The graph shows ${j.name}'s bike ride. ${j.name} rides ${j.d} kilometres away from home in the first ${j.t1} minutes, stays at the same distance until ${j.t1 + j.t2} minutes, then rides back home, arriving after ${j.t1 + j.t2 + j.t3} minutes.`;
}

export const genSdtGraphs: SkillGenerator = (level) => {
  const j = makeJourney();
  const graph = journeyGraph(j);
  const intro = `The distance–time graph shows ${j.name}'s bike ride from home and back.`;

  if (level === 1) {
    if (pick([true, false])) {
      return {
        calculatorAllowed: false,
        promptText: `${intro} What does the horizontal (flat) part of the graph tell you?`,
        spokenPrompt: `${journeySpeech(j)} What does the flat part of the graph tell you?`,
        hintSpoken:
          "On a distance–time graph a flat line means the distance from home is not changing.",
        canonicalAnswer: `${j.name} stopped`,
        acceptedVariants: ["stopped", "stationary", "not moving", "resting"],
        choices: [
          `${j.name} stopped`,
          `${j.name} went fastest`,
          `${j.name} rode uphill`,
          `${j.name} was riding home`,
        ],
        workedSolution: `The distance stays at ${j.d} km from ${j.t1} to ${j.t1 + j.t2} minutes, so ${j.name} was stationary (stopped) for ${j.t2} minutes.`,
        graph,
        answerFormat: "text",
      };
    }
    return {
      calculatorAllowed: false,
      promptText: `${intro} For how many minutes did ${j.name} stop?`,
      spokenPrompt: `${journeySpeech(j)} For how many minutes did ${j.name} stop?`,
      hintSpoken:
        "Find where the line is flat. Read the time where the flat part starts and where it ends, then subtract.",
      canonicalAnswer: String(j.t2),
      unit: "minutes",
      workedSolution: `The line is flat from ${j.t1} to ${j.t1 + j.t2} minutes: ${j.t1 + j.t2} − ${j.t1} = ${j.t2} minutes.`,
      graph,
    };
  }

  if (level === 2) {
    return {
      calculatorAllowed: true,
      promptText: `${intro} Work out ${j.name}'s speed, in km/h, for the FIRST part of the journey.`,
      spokenPrompt: `${journeySpeech(j)} Work out the speed, in kilometres per hour, for the first part of the journey.`,
      hintSpoken: `Read the distance (${j.d} km) and time (${j.t1} minutes) for the first section. Change the minutes into hours before dividing.`,
      canonicalAnswer: String(j.s1),
      unit: "km/h",
      workedSolution: `${j.d} km in ${j.t1} minutes = ${fmt(j.t1 / 60)} hours. Speed = ${j.d} ÷ ${fmt(j.t1 / 60)} = ${j.s1} km/h.`,
      graph,
    };
  }

  const total = j.t1 + j.t2 + j.t3;
  const avg = (2 * j.d * 60) / total;
  if (hasAtMostDp(avg, 1) && pick([true, false])) {
    return {
      calculatorAllowed: true,
      promptText: `${intro} Work out ${j.name}'s average speed, in km/h, for the WHOLE journey (including the stop).`,
      spokenPrompt: `${journeySpeech(j)} Work out the average speed in kilometres per hour for the whole journey, including the stop.`,
      hintSpoken: `Total distance is there AND back: 2 × ${j.d} km. Total time is the whole ${total} minutes, changed into hours.`,
      canonicalAnswer: fmt(avg),
      unit: "km/h",
      workedSolution: `Total distance = ${2 * j.d} km. Total time = ${total} minutes = ${fmt(total / 60)} hours. Average speed = ${2 * j.d} ÷ ${fmt(total / 60)} = ${fmt(avg)} km/h.`,
      graph,
    };
  }
  return {
    calculatorAllowed: true,
    promptText: `${intro} Work out ${j.name}'s speed, in km/h, on the way HOME.`,
    spokenPrompt: `${journeySpeech(j)} Work out the speed in kilometres per hour on the way home.`,
    hintSpoken:
      "The way home is the last section, where the line comes back down to zero. Read its distance and how many minutes it took.",
    canonicalAnswer: String(j.s3),
    unit: "km/h",
    workedSolution: `Home leg: ${j.d} km from ${j.t1 + j.t2} to ${total} minutes = ${j.t3} minutes = ${fmt(j.t3 / 60)} hours. Speed = ${j.d} ÷ ${fmt(j.t3 / 60)} = ${j.s3} km/h.`,
    graph,
  };
};
