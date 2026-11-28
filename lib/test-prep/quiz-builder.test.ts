import { describe, expect, it } from "vitest";
import { checkQuizAnswer } from "@/lib/quiz/check-quiz-answer";
import {
  countSkills,
  getTestPrepPack,
  getTestPrepQuizTitle,
  parseQuizId,
  parseQuizSlug,
  toQuizSlug,
} from "./packs";
import { buildTestPrepQuiz, SKILL_GENERATORS } from "./quiz-builder";
import { toSpeakable } from "./speech";
import type { SkillLevel, SkillQuestion } from "./types";
import { YEAR_9_AUTUMN_PACK } from "./year9-autumn";

const LEVELS: SkillLevel[] = [1, 2, 3];
const RUNS_PER_LEVEL = 120;
const BROKEN_TEXT = /NaN|undefined|Infinity|\[object|null/;

const allSkillIds = YEAR_9_AUTUMN_PACK.groups.flatMap((g) =>
  g.skills.map((s) => s.id)
);

function assertWellFormed(skillId: string, q: SkillQuestion) {
  const context = `${skillId}: ${q.promptText}`;
  for (const field of [
    q.promptText,
    q.canonicalAnswer,
    q.hintSpoken,
    q.workedSolution,
    q.spokenPrompt ?? "",
  ]) {
    expect(field, context).not.toMatch(BROKEN_TEXT);
  }
  expect(q.promptText.length, context).toBeGreaterThan(10);
  expect(q.canonicalAnswer.trim(), context).not.toBe("");

  // The server must accept its own answer and every listed variant.
  expect(checkQuizAnswer(q, q.canonicalAnswer).isCorrect, context).toBe(true);
  for (const variant of q.acceptedVariants ?? []) {
    expect(
      checkQuizAnswer(q, variant).isCorrect,
      `${context} [${variant}]`
    ).toBe(true);
  }

  // Multiple choice: exactly one option is marked correct.
  if (q.choices) {
    const correct = q.choices.filter((c) => checkQuizAnswer(q, c).isCorrect);
    expect(correct, context).toHaveLength(1);
    expect(new Set(q.choices).size, context).toBe(q.choices.length);
  }

  if (q.graph) {
    for (const [x, y] of q.graph.points) {
      expect(x).toBeLessThanOrEqual(q.graph.xMax);
      expect(y).toBeLessThanOrEqual(q.graph.yMax);
    }
  }
}

describe("Year 9 Autumn test pack", () => {
  it("has a generator for every skill on the topic sheet (and no extras)", () => {
    expect(Object.keys(SKILL_GENERATORS).sort()).toEqual(
      [...allSkillIds].sort()
    );
    expect(countSkills(YEAR_9_AUTUMN_PACK)).toBe(26);
    expect(YEAR_9_AUTUMN_PACK.groups.map((g) => g.title)).toEqual([
      "Properties of Numbers",
      "Ratio",
      "Percentage",
      "Area and Volume",
      "Equations / Inequalities",
      "Speed, Distance, Time",
      "Similar Shapes",
    ]);
  });

  it("covers every group in the mock blueprint", () => {
    for (const group of YEAR_9_AUTUMN_PACK.groups) {
      expect(YEAR_9_AUTUMN_PACK.mockBlueprint[group.id]).toBeGreaterThan(0);
    }
  });

  it("lists each class in exactly one exam sitting", () => {
    const classes = YEAR_9_AUTUMN_PACK.sittings.flatMap((s) => s.classes);
    expect(new Set(classes).size).toBe(classes.length);
    expect(classes).toHaveLength(7);
  });

  it("only links to https resources", () => {
    for (const group of YEAR_9_AUTUMN_PACK.groups) {
      const links = [
        ...(group.resources ?? []),
        ...group.skills.flatMap((s) => s.resources),
      ];
      for (const link of links) {
        expect(link.url).toMatch(/^https:\/\//);
      }
    }
  });
});

describe.each(allSkillIds)("skill generator: %s", (skillId) => {
  it.each(LEVELS)("level %i produces self-consistent questions", (level) => {
    const generate = SKILL_GENERATORS[skillId];
    expect(generate).toBeDefined();
    for (let i = 0; i < RUNS_PER_LEVEL; i++) {
      assertWellFormed(skillId, generate?.(level) as SkillQuestion);
    }
  });
});

describe("mathematical correctness spot checks", () => {
  it("prime factorisations multiply back to the number asked about", () => {
    const generate = SKILL_GENERATORS["prime-factors"];
    for (let i = 0; i < 200; i++) {
      const q = generate?.(pick123(i)) as SkillQuestion;
      const asked = q.promptText.match(/(?:Write|write) (\d+) as a product/);
      if (!asked) {
        continue;
      }
      const target = Number(asked[1]);
      expect(checkQuizAnswer(q, String(target)).isCorrect).toBe(false);
      const product = q.canonicalAnswer
        .replace(/²/g, "^2")
        .replace(/³/g, "^3")
        .replace(/⁴/g, "^4")
        .replace(/⁵/g, "^5")
        .split(" × ")
        .reduce((acc, token) => {
          const [base, exp] = token.split("^").map(Number);
          return acc * (base as number) ** (exp ?? 1);
        }, 1);
      expect(product).toBe(target);
    }
  });

  it("simplified ratios have no common factor", () => {
    const generate = SKILL_GENERATORS["ratio-simplify"];
    for (let i = 0; i < 200; i++) {
      const q = generate?.(pick123(i)) as SkillQuestion;
      const parts = q.canonicalAnswer.split(":").map(Number);
      const g = parts.reduce((a, b) => gcdOf(a, b), 0);
      expect(g, q.promptText).toBe(1);
      expect(parts.every(Number.isInteger)).toBe(true);
    }
  });

  it("integer-list inequality answers are exactly the integers in range", () => {
    const generate = SKILL_GENERATORS.inequalities;
    for (let i = 0; i < 200; i++) {
      const q = generate?.(3) as SkillQuestion;
      const m = q.promptText.match(
        /that (−?\d+) (<|≤) (\d+)n ([+−]) (\d+) (<|≤) (−?\d+)/
      );
      expect(m, q.promptText).not.toBeNull();
      if (!m) {
        continue;
      }
      const toNum = (s: string) => Number(s.replace("−", "-"));
      const lower = toNum(m[1] as string);
      const k = Number(m[3]);
      const c = (m[4] === "−" ? -1 : 1) * Number(m[5]);
      const upper = toNum(m[7] as string);
      const expected: number[] = [];
      for (let n = -50; n <= 50; n++) {
        const e = k * n + c;
        const okLow = m[2] === "<" ? lower < e : lower <= e;
        const okHigh = m[6] === "<" ? e < upper : e <= upper;
        if (okLow && okHigh) {
          expected.push(n);
        }
      }
      expect(q.canonicalAnswer).toBe(expected.join(", "));
    }
  });
});

describe("quiz assembly", () => {
  it("builds a 5-question skill drill ramping warm-up to stretch", () => {
    const quiz = buildTestPrepQuiz({
      packId: "y9-autumn",
      kind: "skill",
      targetId: "reverse-percent",
    });
    expect(quiz).toHaveLength(5);
    expect(quiz.map((q) => q.index)).toEqual([0, 1, 2, 3, 4]);
    expect(quiz[0]?.difficultyLabel).toBe("Q1 · Warm-up");
    expect(quiz[4]?.difficultyLabel).toBe("Q5 · Stretch");
    expect(quiz[0]?.spokenPrompt.startsWith("Question one.")).toBe(true);
  });

  it("builds topic quizzes with one question per skill (min 5)", () => {
    for (const group of YEAR_9_AUTUMN_PACK.groups) {
      const quiz = buildTestPrepQuiz({
        packId: "y9-autumn",
        kind: "topic",
        targetId: group.id,
      });
      expect(quiz).toHaveLength(Math.max(5, group.skills.length));
      for (const skill of group.skills) {
        expect(
          quiz.some((q) => q.difficultyLabel.includes(skill.shortTitle)),
          `${group.id} missing ${skill.id}`
        ).toBe(true);
      }
    }
  });

  it("builds a mock that follows the blueprint", () => {
    const quiz = buildTestPrepQuiz({
      packId: "y9-autumn",
      kind: "mock",
      targetId: "",
    });
    const total = Object.values(YEAR_9_AUTUMN_PACK.mockBlueprint).reduce(
      (a, b) => a + b,
      0
    );
    expect(quiz).toHaveLength(total);
    expect(new Set(quiz.map((q) => q.index)).size).toBe(total);
  });
});

describe("quiz slugs", () => {
  it("round-trips skill, topic and mock quiz slugs", () => {
    for (const quizId of ["skill-hcf-lcm", "topic-ratio", "mock"]) {
      const ref = parseQuizId("y9-autumn", quizId);
      expect(ref).not.toBeNull();
      const slug = toQuizSlug(ref as NonNullable<typeof ref>);
      expect(slug.length).toBeLessThanOrEqual(96);
      expect(parseQuizSlug(slug)).toEqual(ref);
    }
  });

  it("rejects unknown packs, skills and groups", () => {
    expect(parseQuizId("nope", "mock")).toBeNull();
    expect(parseQuizId("y9-autumn", "skill-not-a-skill")).toBeNull();
    expect(parseQuizId("y9-autumn", "topic-not-a-group")).toBeNull();
    expect(parseQuizSlug("compound-interest")).toBeNull();
    expect(getTestPrepPack("y9-autumn")).toBeDefined();
  });

  it("gives readable titles for the Watcher dashboard", () => {
    expect(getTestPrepQuizTitle("test:y9-autumn:mock")).toBe(
      "Y9 Autumn Test · Full Mock"
    );
    expect(getTestPrepQuizTitle("test:y9-autumn:skill-nets")).toBe(
      "Y9 Autumn Test · Nets"
    );
    expect(getTestPrepQuizTitle("ratio-sharing")).toBeUndefined();
  });
});

describe("toSpeakable", () => {
  it("reads maths symbols aloud naturally", () => {
    expect(toSpeakable("Simplify 12 : 18")).toBe("Simplify 12 to 18");
    expect(toSpeakable("Increase £80 by 15%.")).toBe(
      "Increase 80 pounds by 15 percent."
    );
    expect(toSpeakable("Area is 12 cm²")).toBe("Area is 12 square centimetres");
    expect(toSpeakable("Solve 3x − 4 ≥ 11")).toContain(
      "minus 4 is greater than or equal to 11"
    );
  });
});

function pick123(i: number): SkillLevel {
  return ((i % 3) + 1) as SkillLevel;
}

function gcdOf(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    [x, y] = [y, x % y];
  }
  return x;
}
