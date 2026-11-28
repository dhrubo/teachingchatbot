import type { StoredQuizQuestion } from "@/lib/db/schema";
import {
  checkMathAnswer,
  type MathAnswerCheckResult,
} from "@/lib/math/check-answer";
import { checkStructuredAnswer } from "@/lib/math/check-structured-answer";

/** Grades a learner's answer using the question's declared answer format. */
export function checkQuizAnswer(
  question: Pick<
    StoredQuizQuestion,
    "canonicalAnswer" | "acceptedVariants" | "answerFormat"
  >,
  learnerInput: string
): MathAnswerCheckResult {
  const format = question.answerFormat ?? "math";
  if (format === "math") {
    return checkMathAnswer({
      learnerInput,
      canonicalAnswer: question.canonicalAnswer,
      acceptedVariants: question.acceptedVariants,
    });
  }
  return checkStructuredAnswer({
    format,
    learnerInput,
    canonicalAnswer: question.canonicalAnswer,
    acceptedVariants: question.acceptedVariants,
  });
}
