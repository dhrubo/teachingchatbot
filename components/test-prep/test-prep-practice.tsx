"use client";

import { ArrowLeft, CirclePlay, FileText, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AntiCheatQuiz } from "@/components/quiz/anti-cheat-quiz";
import { TopNavBar } from "@/components/ranedeer/top-nav-bar";
import type { EdexcelTier } from "@/lib/db/schema";
import type { ResourceLink } from "@/lib/test-prep/types";

export type TestPrepPracticeProps = {
  packId: string;
  packTitle: string;
  quizSlug: string;
  title: string;
  subtitle: string;
  resources: ResourceLink[];
  askPrompt?: string;
  learner: {
    nickname: string;
    tier: EdexcelTier;
    targetGrade: number;
    reminderEnabled: boolean;
    currentStreak: number;
    totalXp: number;
    speechSpeed: string;
  };
};

export function TestPrepPractice({
  packId,
  packTitle,
  quizSlug,
  title,
  subtitle,
  resources,
  askPrompt,
  learner,
}: TestPrepPracticeProps) {
  const router = useRouter();
  const [streak, setStreak] = useState(learner.currentStreak);
  const hubHref = `/test-prep/${packId}`;

  return (
    <div className="min-h-screen pb-20">
      <TopNavBar
        currentStreak={streak}
        nickname={learner.nickname}
        reminderEnabled={learner.reminderEnabled}
        targetGrade={learner.targetGrade}
        tier={learner.tier}
        totalXp={learner.totalXp}
      />

      <main className="mx-auto flex max-w-4xl flex-col gap-4 px-4 pt-6">
        <div className="flex flex-col gap-2">
          <Link
            className="inline-flex items-center gap-1.5 self-start text-slate-300 text-xs hover:text-white"
            href={hubHref}
          >
            <ArrowLeft className="size-3.5" />
            {packTitle}
          </Link>
          <h1 className="font-extrabold text-white text-xl sm:text-2xl">
            {title}
          </h1>
          <p className="text-slate-400 text-sm">{subtitle}</p>
          {resources.length > 0 || askPrompt ? (
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
              {resources.map((r) => (
                <a
                  className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 hover:underline"
                  href={r.url}
                  key={r.url + r.kind}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {r.kind === "video" ? (
                    <CirclePlay className="size-3.5" />
                  ) : (
                    <FileText className="size-3.5" />
                  )}
                  {r.label}
                </a>
              ))}
              {askPrompt ? (
                <Link
                  className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200 hover:underline"
                  href={`/chat?q=${encodeURIComponent(askPrompt)}`}
                >
                  <MessageCircle className="size-3.5" />
                  Ask the tutor first
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <AntiCheatQuiz
          backLabel="Back to the test topic list"
          onBackToTutorial={() => {
            router.push(hubHref);
            router.refresh();
          }}
          onQuizCompleted={({ currentStreak }) => setStreak(currentStreak)}
          speechSpeed={learner.speechSpeed}
          topicSlug={quizSlug}
          topicTitle={title}
        />
      </main>
    </div>
  );
}
