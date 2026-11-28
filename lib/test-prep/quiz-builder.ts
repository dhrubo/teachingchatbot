import type { StoredQuizQuestion } from "@/lib/db/schema";
import {
  genArea2D,
  genCircle,
  genNets,
  genSurfaceAreaCylinder,
  genSurfaceAreaPrism,
  genVolumeCylinder,
  genVolumePrism,
} from "./generators/area-volume";
import {
  genEquations,
  genInequalities,
} from "./generators/equations-inequalities";
import {
  genCompoundInterest,
  genPercentChange,
  genPercentIncreaseDecrease,
  genPercentProblems,
  genRepeatedPercent,
  genReversePercent,
  genSimpleInterest,
} from "./generators/percentage";
import {
  genHcfLcm,
  genNumberTypes,
  genPrimeFactors,
} from "./generators/properties-of-numbers";
import {
  genRatioMoreThan,
  genRatioMToN,
  genRatioOneToN,
  genRatioSimplify,
} from "./generators/ratio";
import { genSimilarArea } from "./generators/similar-shapes";
import { genSdtGraphs, genSdtWorded } from "./generators/speed-distance-time";
import { findSkill, getTestPrepPack } from "./packs";
import { pick, shuffle } from "./random";
import { toSpeakable } from "./speech";
import type {
  SkillGenerator,
  SkillLevel,
  SkillQuestion,
  TestPrepPack,
  TestPrepQuizRef,
} from "./types";

/** Skill id -> deterministic, template-based question generator. */
export const SKILL_GENERATORS: Record<string, SkillGenerator> = {
  "prime-factors": genPrimeFactors,
  "hcf-lcm": genHcfLcm,
  "number-types": genNumberTypes,
  "ratio-simplify": genRatioSimplify,
  "ratio-one-to-n": genRatioOneToN,
  "ratio-m-to-n": genRatioMToN,
  "ratio-more-than": genRatioMoreThan,
  "percent-increase-decrease": genPercentIncreaseDecrease,
  "percent-change": genPercentChange,
  "reverse-percent": genReversePercent,
  "percent-problems": genPercentProblems,
  "repeated-percent": genRepeatedPercent,
  "simple-interest": genSimpleInterest,
  "compound-interest": genCompoundInterest,
  nets: genNets,
  "area-2d": genArea2D,
  circle: genCircle,
  "surface-area-prism": genSurfaceAreaPrism,
  "surface-area-cylinder": genSurfaceAreaCylinder,
  "volume-prism": genVolumePrism,
  "volume-cylinder": genVolumeCylinder,
  equations: genEquations,
  inequalities: genInequalities,
  "sdt-worded": genSdtWorded,
  "sdt-graphs": genSdtGraphs,
  "similar-area": genSimilarArea,
};

const LEVEL_LABEL: Record<SkillLevel, string> = {
  1: "Warm-up",
  2: "Core",
  3: "Stretch",
};

type PlannedQuestion = { skillId: string; level: SkillLevel };

const NUMBER_WORDS = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
];

function generateSkillQuestion(
  skillId: string,
  level: SkillLevel
): SkillQuestion {
  const generator = SKILL_GENERATORS[skillId];
  if (!generator) {
    throw new Error(`No generator registered for skill "${skillId}"`);
  }
  return generator(level);
}

function finalise(
  pack: TestPrepPack,
  plan: PlannedQuestion[],
  showSkillName: boolean
): StoredQuizQuestion[] {
  return plan.map(({ skillId, level }, index) => {
    const q = generateSkillQuestion(skillId, level);
    const skillName = findSkill(pack, skillId)?.skill.shortTitle ?? skillId;
    const qNumber = NUMBER_WORDS[index] ?? String(index + 1);
    return {
      ...q,
      index,
      difficultyLabel: showSkillName
        ? `Q${index + 1} · ${skillName} · ${LEVEL_LABEL[level]}`
        : `Q${index + 1} · ${LEVEL_LABEL[level]}`,
      spokenPrompt: `Question ${qNumber}. ${q.spokenPrompt ?? toSpeakable(q.promptText)}`,
    };
  });
}

/** Ramp difficulty across a quiz: first third warm-up, middle core, last third stretch. */
function rampLevel(position: number, total: number): SkillLevel {
  if (position < total / 3) {
    return 1;
  }
  return position < (2 * total) / 3 ? 2 : 3;
}

function planSkillDrill(skillId: string): PlannedQuestion[] {
  const levels: SkillLevel[] = [1, 1, 2, 2, 3];
  return levels.map((level) => ({ skillId, level }));
}

function planTopicQuiz(pack: TestPrepPack, groupId: string): PlannedQuestion[] {
  const group = pack.groups.find((g) => g.id === groupId);
  if (!group) {
    return [];
  }
  const skillIds = group.skills.map((s) => s.id);
  const order = [...skillIds];
  // Small groups are padded to 5 questions with extra skills from the group.
  while (order.length < 5) {
    order.push(...shuffle(skillIds));
  }
  const trimmed = order.slice(0, Math.max(5, skillIds.length));
  return trimmed.map((skillId, i) => ({
    skillId,
    level: rampLevel(i, trimmed.length),
  }));
}

function planMock(pack: TestPrepPack): PlannedQuestion[] {
  const plan: PlannedQuestion[] = [];
  for (const group of pack.groups) {
    const count = pack.mockBlueprint[group.id] ?? 0;
    const skills = shuffle(group.skills.map((s) => s.id));
    for (let i = 0; i < count; i++) {
      const skillId = skills[i % skills.length];
      if (skillId) {
        plan.push({ skillId, level: pick<SkillLevel>([2, 2, 3]) });
      }
    }
  }
  return plan;
}

export function buildTestPrepQuiz(ref: TestPrepQuizRef): StoredQuizQuestion[] {
  const pack = getTestPrepPack(ref.packId);
  if (!pack) {
    return [];
  }
  if (ref.kind === "skill") {
    return finalise(pack, planSkillDrill(ref.targetId), false);
  }
  if (ref.kind === "topic") {
    return finalise(pack, planTopicQuiz(pack, ref.targetId), true);
  }
  return finalise(pack, planMock(pack), true);
}
