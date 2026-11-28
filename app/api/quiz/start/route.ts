import { getTopicBySlug } from "@/lib/curriculum/edexcel-1ma1";
import { getOrCreateLearner } from "@/lib/db/queries/learners";
import { createQuizAttempt } from "@/lib/db/queries/quizzes";
import type { EdexcelTier, StoredQuizQuestion } from "@/lib/db/schema";
import { ChatbotError } from "@/lib/errors";
import { ensureLearnerCookie } from "@/lib/learner-session";
import {
  generateProceduralQuiz,
  toPublicQuizQuestion,
} from "@/lib/quiz/procedural-generator";
import {
  describeQuiz,
  isTestPrepQuizSlug,
  parseQuizSlug,
} from "@/lib/test-prep/packs";
import { buildTestPrepQuiz } from "@/lib/test-prep/quiz-builder";
import { quizStartSchema } from "./schema";

type ResolvedQuiz = {
  slug: string;
  title: string;
  buildQuestions: (tier: EdexcelTier) => StoredQuizQuestion[];
};

/** Edexcel topic quizzes and school test-prep quizzes share this endpoint. */
function resolveQuiz(slug: string): ResolvedQuiz | null {
  if (isTestPrepQuizSlug(slug)) {
    const ref = parseQuizSlug(slug);
    const meta = ref ? describeQuiz(ref) : null;
    if (!(ref && meta)) {
      return null;
    }
    return {
      slug,
      title: meta.title,
      buildQuestions: () => buildTestPrepQuiz(ref),
    };
  }
  const topic = getTopicBySlug(slug);
  if (!topic) {
    return null;
  }
  return {
    slug: topic.slug,
    title: topic.title,
    buildQuestions: (tier) => generateProceduralQuiz(topic.slug, tier),
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return new ChatbotError("bad_request:quiz").toResponse();
  }

  const parsed = quizStartSchema.safeParse(rawBody);
  if (!parsed.success) {
    return new ChatbotError("bad_request:quiz").toResponse();
  }

  const quiz = resolveQuiz(parsed.data.topicSlug);
  if (!quiz) {
    return new ChatbotError(
      "bad_request:quiz",
      "Unknown quiz topic slug"
    ).toResponse();
  }

  try {
    const learnerId = await ensureLearnerCookie();
    const learnerProfile = await getOrCreateLearner(learnerId);
    const questions = quiz.buildQuestions(learnerProfile.tier);

    const attempt = await createQuizAttempt({
      learnerId,
      topicSlug: quiz.slug,
      questions,
    });

    const firstQuestion = questions[0];
    if (!firstQuestion) {
      return new ChatbotError("bad_request:quiz").toResponse();
    }

    return Response.json({
      attemptId: attempt.id,
      topicSlug: quiz.slug,
      topicTitle: quiz.title,
      totalQuestions: questions.length,
      currentIndex: 0,
      question: toPublicQuizQuestion(firstQuestion),
    });
  } catch (error) {
    if (error instanceof ChatbotError) {
      return error.toResponse();
    }
    return new ChatbotError(
      "bad_request:database",
      error instanceof Error ? error.message : String(error)
    ).toResponse();
  }
}
