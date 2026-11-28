import type { StoredQuizQuestion } from "@/lib/db/schema";

/** 1 = warm-up, 2 = core exam style, 3 = stretch. */
export type SkillLevel = 1 | 2 | 3;

/** A generated question before it is numbered into a quiz. */
export type SkillQuestion = Omit<
  StoredQuizQuestion,
  | "index"
  | "difficultyLabel"
  | "spokenPrompt"
  | "learnerAnswer"
  | "isCorrect"
  | "timeTakenMs"
> & {
  /** Optional speech-friendly override; otherwise derived from promptText. */
  spokenPrompt?: string;
};

export type SkillGenerator = (level: SkillLevel) => SkillQuestion;

export type ResourceLink = {
  kind: "video" | "worksheet";
  label: string;
  url: string;
};

export type TestPrepSkill = {
  id: string;
  title: string;
  shortTitle: string;
  /** What the learner must be able to do, in one line. */
  summary: string;
  resources: ResourceLink[];
  /** Existing full voice tutorial that teaches this skill, if any. */
  relatedTopicSlug?: string;
  /** Pre-filled question for the Ask & Play chat. */
  askPrompt: string;
};

export type TestPrepGroup = {
  id: string;
  title: string;
  /** Tailwind classes for the header band (mirrors the school topic sheet). */
  accentClass: string;
  skills: TestPrepSkill[];
  resources?: ResourceLink[];
};

export type ExamSitting = {
  /** ISO date, yyyy-mm-dd. */
  date: string;
  label: string;
  classes: string[];
};

export type TestPrepPack = {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  sittings: ExamSitting[];
  groups: TestPrepGroup[];
  /** Questions per group in the full mock test. */
  mockBlueprint: Record<string, number>;
};

export type TestPrepQuizKind = "skill" | "topic" | "mock";

export type TestPrepQuizRef = {
  packId: string;
  kind: TestPrepQuizKind;
  /** Skill id or group id; empty for the mock. */
  targetId: string;
};
