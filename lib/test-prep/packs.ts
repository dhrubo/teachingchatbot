import type {
  TestPrepGroup,
  TestPrepPack,
  TestPrepQuizRef,
  TestPrepSkill,
} from "./types";
import { YEAR_9_AUTUMN_PACK } from "./year9-autumn";

/*
 * Client-safe registry of school test packs. Quiz attempts for a pack are
 * stored under a topicSlug of the form `test:<packId>:<quizId>` so they reuse
 * the existing quiz tables, scoring and Watcher views with no schema change.
 */

export const TEST_PREP_PACKS: readonly TestPrepPack[] = [YEAR_9_AUTUMN_PACK];

export const DEFAULT_TEST_PREP_PACK_ID = YEAR_9_AUTUMN_PACK.id;

const SLUG_PREFIX = "test:";

export function getTestPrepPack(packId: string): TestPrepPack | undefined {
  return TEST_PREP_PACKS.find((p) => p.id === packId);
}

export function findSkill(
  pack: TestPrepPack,
  skillId: string
): { group: TestPrepGroup; skill: TestPrepSkill } | undefined {
  for (const group of pack.groups) {
    const skill = group.skills.find((s) => s.id === skillId);
    if (skill) {
      return { group, skill };
    }
  }
  return;
}

export function countSkills(pack: TestPrepPack): number {
  return pack.groups.reduce((sum, g) => sum + g.skills.length, 0);
}

/** URL segment for a quiz inside a pack: skill-x, topic-y or mock. */
export function quizIdFor(ref: Omit<TestPrepQuizRef, "packId">): string {
  return ref.kind === "mock" ? "mock" : `${ref.kind}-${ref.targetId}`;
}

export function parseQuizId(
  packId: string,
  quizId: string
): TestPrepQuizRef | null {
  const pack = getTestPrepPack(packId);
  if (!pack) {
    return null;
  }
  if (quizId === "mock") {
    return { packId, kind: "mock", targetId: "" };
  }
  if (quizId.startsWith("skill-")) {
    const targetId = quizId.slice("skill-".length);
    return findSkill(pack, targetId)
      ? { packId, kind: "skill", targetId }
      : null;
  }
  if (quizId.startsWith("topic-")) {
    const targetId = quizId.slice("topic-".length);
    return pack.groups.some((g) => g.id === targetId)
      ? { packId, kind: "topic", targetId }
      : null;
  }
  return null;
}

export function toQuizSlug(ref: TestPrepQuizRef): string {
  return `${SLUG_PREFIX}${ref.packId}:${quizIdFor(ref)}`;
}

export function isTestPrepQuizSlug(slug: string): boolean {
  return slug.startsWith(SLUG_PREFIX);
}

export function parseQuizSlug(slug: string): TestPrepQuizRef | null {
  if (!isTestPrepQuizSlug(slug)) {
    return null;
  }
  const [packId, quizId] = slug.slice(SLUG_PREFIX.length).split(":");
  if (!(packId && quizId)) {
    return null;
  }
  return parseQuizId(packId, quizId);
}

export function describeQuiz(ref: TestPrepQuizRef): {
  title: string;
  subtitle: string;
} | null {
  const pack = getTestPrepPack(ref.packId);
  if (!pack) {
    return null;
  }
  if (ref.kind === "mock") {
    const total = Object.values(pack.mockBlueprint).reduce((a, b) => a + b, 0);
    return {
      title: `${pack.shortTitle} · Full Mock`,
      subtitle: `${total} mixed questions covering every topic on the list.`,
    };
  }
  if (ref.kind === "topic") {
    const group = pack.groups.find((g) => g.id === ref.targetId);
    return group
      ? {
          title: `${pack.shortTitle} · ${group.title}`,
          subtitle: `One question on each skill: ${group.skills.map((s) => s.shortTitle).join(", ")}.`,
        }
      : null;
  }
  const found = findSkill(pack, ref.targetId);
  return found
    ? {
        title: `${pack.shortTitle} · ${found.skill.shortTitle}`,
        subtitle: found.skill.title,
      }
    : null;
}

/** Human title for any quiz slug (Edexcel topic titles are resolved elsewhere). */
export function getTestPrepQuizTitle(slug: string): string | undefined {
  const ref = parseQuizSlug(slug);
  return ref ? describeQuiz(ref)?.title : undefined;
}
