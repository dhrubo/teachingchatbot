import { notFound } from "next/navigation";
import { TestPrepHub } from "@/components/test-prep/test-prep-hub";
import { getOrCreateLearner } from "@/lib/db/queries/learners";
import {
  type BestQuizScoreSummary,
  getBestQuizScoresByTopic,
} from "@/lib/db/queries/quizzes";
import { resolveLearnerIdFromCookies } from "@/lib/learner-session";
import { getTestPrepPack } from "@/lib/test-prep/packs";

export const dynamic = "force-dynamic";

export default async function TestPrepPackPage({
  params,
}: {
  params: Promise<{ packId: string }>;
}) {
  const { packId } = await params;
  const pack = getTestPrepPack(packId);
  if (!pack) {
    notFound();
  }

  const learnerId = await resolveLearnerIdFromCookies();
  const [learner, allScores] = await Promise.all([
    getOrCreateLearner(learnerId),
    getBestQuizScoresByTopic(learnerId),
  ]);

  const prefix = `test:${pack.id}:`;
  const scoresBySlug: Record<string, BestQuizScoreSummary> = {};
  for (const [slug, score] of Object.entries(allScores)) {
    if (slug.startsWith(prefix)) {
      scoresBySlug[slug] = score;
    }
  }

  return (
    <TestPrepHub
      learner={{
        nickname: learner.nickname,
        tier: learner.tier,
        targetGrade: learner.targetGrade,
        reminderEnabled: learner.reminderEnabled,
        currentStreak: learner.currentStreak,
        totalXp: learner.totalXp,
      }}
      pack={pack}
      scoresBySlug={scoresBySlug}
    />
  );
}
