import { notFound } from "next/navigation";
import { TestPrepPractice } from "@/components/test-prep/test-prep-practice";
import { getOrCreateLearner } from "@/lib/db/queries/learners";
import { resolveLearnerIdFromCookies } from "@/lib/learner-session";
import {
  describeQuiz,
  findSkill,
  getTestPrepPack,
  parseQuizId,
  toQuizSlug,
} from "@/lib/test-prep/packs";

export const dynamic = "force-dynamic";

export default async function TestPrepQuizPage({
  params,
}: {
  params: Promise<{ packId: string; quizId: string }>;
}) {
  const { packId, quizId } = await params;
  const pack = getTestPrepPack(packId);
  const ref = parseQuizId(packId, quizId);
  const meta = ref ? describeQuiz(ref) : null;
  if (!(pack && ref && meta)) {
    notFound();
  }

  const skill =
    ref.kind === "skill" ? findSkill(pack, ref.targetId)?.skill : undefined;
  const group =
    ref.kind === "topic"
      ? pack.groups.find((g) => g.id === ref.targetId)
      : undefined;

  const learnerId = await resolveLearnerIdFromCookies();
  const learner = await getOrCreateLearner(learnerId);

  return (
    <TestPrepPractice
      askPrompt={skill?.askPrompt}
      learner={{
        nickname: learner.nickname,
        tier: learner.tier,
        targetGrade: learner.targetGrade,
        reminderEnabled: learner.reminderEnabled,
        currentStreak: learner.currentStreak,
        totalXp: learner.totalXp,
        speechSpeed: learner.speechSpeed,
      }}
      packId={pack.id}
      packTitle={pack.title}
      quizSlug={toQuizSlug(ref)}
      resources={skill?.resources ?? group?.resources ?? []}
      subtitle={meta.subtitle}
      title={meta.title}
    />
  );
}
