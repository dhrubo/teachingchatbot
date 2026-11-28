"use client";

import {
  CalendarDays,
  CheckCircle2,
  CirclePlay,
  ClipboardCheck,
  FileText,
  MessageCircle,
  Mic,
  Target,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { TopNavBar } from "@/components/ranedeer/top-nav-bar";
import type { BestQuizScoreSummary } from "@/lib/db/queries/quizzes";
import type { EdexcelTier } from "@/lib/db/schema";
import { countSkills, quizIdFor, toQuizSlug } from "@/lib/test-prep/packs";
import type {
  ExamSitting,
  TestPrepPack,
  TestPrepSkill,
} from "@/lib/test-prep/types";
import { cn } from "@/lib/utils";

export type TestPrepHubProps = {
  pack: TestPrepPack;
  learner: {
    nickname: string;
    tier: EdexcelTier;
    targetGrade: number;
    reminderEnabled: boolean;
    currentStreak: number;
    totalXp: number;
  };
  scoresBySlug: Record<string, BestQuizScoreSummary>;
};

const PASS_MARK = 80;
const DAY_MS = 86_400_000;

function readStoredClass(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeClass(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode etc. — the picker still works for this visit.
  }
}

/** Whole days from local "today" to the exam date (negative once it's passed). */
function daysUntil(isoDate: string, today: Date): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  const exam = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  return Math.round((exam.getTime() - start.getTime()) / DAY_MS);
}

function countdownText(days: number): string {
  if (days > 1) {
    return `${days} days to go`;
  }
  if (days === 1) {
    return "Tomorrow!";
  }
  if (days === 0) {
    return "Today — good luck!";
  }
  return "Done — keep revising for the next one";
}

function ScoreBadge({
  score,
  onAccent = false,
}: {
  score?: BestQuizScoreSummary;
  /** Sits on a coloured topic header, so needs its own dark backing. */
  onAccent?: boolean;
}) {
  if (onAccent) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/45 px-2.5 py-1 font-semibold text-[11px] text-white">
        {score && score.bestScorePercent >= PASS_MARK ? (
          <CheckCircle2 className="size-3 text-emerald-300" />
        ) : null}
        {score ? `Best ${score.bestScorePercent}%` : "Not started"}
      </span>
    );
  }
  if (!score) {
    return (
      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-slate-400">
        Not started
      </span>
    );
  }
  if (score.bestScorePercent >= PASS_MARK) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-semibold text-[11px] text-emerald-200">
        <CheckCircle2 className="size-3 text-emerald-400" />
        {score.bestScorePercent}%
      </span>
    );
  }
  return (
    <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 font-semibold text-[11px] text-amber-200">
      Best {score.bestScorePercent}%
    </span>
  );
}

function SkillRow({
  index,
  packId,
  skill,
  score,
}: {
  index: number;
  packId: string;
  skill: TestPrepSkill;
  score?: BestQuizScoreSummary;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-950/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-slate-500">{index}</span>
          <h3 className="font-semibold text-sm text-white">{skill.title}</h3>
          <ScoreBadge score={score} />
        </div>
        <p className="text-slate-400 text-xs leading-relaxed">
          {skill.summary}
        </p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[11px]">
          {skill.resources.map((r) => (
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
          <Link
            className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200 hover:underline"
            href={`/chat?q=${encodeURIComponent(skill.askPrompt)}`}
          >
            <MessageCircle className="size-3.5" />
            Ask the tutor
          </Link>
          {skill.relatedTopicSlug ? (
            <Link
              className="inline-flex items-center gap-1 text-orange-300 hover:text-orange-200 hover:underline"
              href={`/learn/${skill.relatedTopicSlug}`}
            >
              <Mic className="size-3.5" />
              Voice lesson
            </Link>
          ) : null}
        </div>
      </div>
      <Link
        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 font-bold text-emerald-100 text-xs transition hover:bg-emerald-500/25 sm:self-center"
        href={`/test-prep/${packId}/${quizIdFor({ kind: "skill", targetId: skill.id })}`}
      >
        <Target className="size-3.5 text-emerald-400" />
        Practise 5 Qs
      </Link>
    </li>
  );
}

export function TestPrepHub({ pack, learner, scoresBySlug }: TestPrepHubProps) {
  const storageKey = `test-prep:${pack.id}:class`;
  const allClasses = pack.sittings.flatMap((s) => s.classes);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
    const stored = readStoredClass(storageKey);
    if (stored && pack.sittings.some((s) => s.classes.includes(stored))) {
      setSelectedClass(stored);
    }
  }, [storageKey, pack.sittings]);

  const sitting: ExamSitting | undefined = pack.sittings.find((s) =>
    selectedClass ? s.classes.includes(selectedClass) : false
  );

  const scoreFor = (kind: "skill" | "topic" | "mock", targetId = "") =>
    scoresBySlug[toQuizSlug({ packId: pack.id, kind, targetId })];

  const { passedSkills, nextSkill } = useMemo(() => {
    const skills = pack.groups.flatMap((g) => g.skills);
    const scored = skills.map((skill) => ({
      skill,
      score:
        scoresBySlug[
          toQuizSlug({ packId: pack.id, kind: "skill", targetId: skill.id })
        ],
    }));
    const passed = scored.filter(
      (s) => (s.score?.bestScorePercent ?? 0) >= PASS_MARK
    ).length;
    // Suggest the weakest attempted skill, otherwise the first untouched one.
    const attemptedWeak = scored
      .filter((s) => s.score && s.score.bestScorePercent < PASS_MARK)
      .sort(
        (a, b) =>
          (a.score?.bestScorePercent ?? 0) - (b.score?.bestScorePercent ?? 0)
      )[0];
    const untouched = scored.find((s) => !s.score);
    return {
      passedSkills: passed,
      nextSkill: (attemptedWeak ?? untouched)?.skill,
    };
  }, [pack, scoresBySlug]);

  const totalSkills = countSkills(pack);
  const readiness = Math.round((passedSkills / totalSkills) * 100);
  const mockScore = scoreFor("mock");
  const mockQuestions = Object.values(pack.mockBlueprint).reduce(
    (a, b) => a + b,
    0
  );

  const skillNumbers = new Map(
    pack.groups.flatMap((g) => g.skills).map((s, i) => [s.id, i + 1])
  );

  return (
    <div className="min-h-screen pb-20">
      <TopNavBar
        currentStreak={learner.currentStreak}
        nickname={learner.nickname}
        reminderEnabled={learner.reminderEnabled}
        targetGrade={learner.targetGrade}
        tier={learner.tier}
        totalXp={learner.totalXp}
      />

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6">
        <section className="glass-panel grid gap-5 rounded-2xl p-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 font-semibold text-sky-200 text-xs">
              <ClipboardCheck className="size-3.5" />
              School test revision
            </span>
            <h1 className="font-extrabold text-2xl text-white tracking-tight sm:text-3xl">
              {pack.title}
            </h1>
            <p className="max-w-xl text-slate-300 text-sm">{pack.subtitle}</p>

            <div className="space-y-2 pt-1">
              <p className="font-semibold text-slate-300 text-xs">
                Pick your class to see your exam date:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {allClasses.map((cls) => (
                  <button
                    aria-pressed={selectedClass === cls}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 font-mono font-semibold text-xs transition",
                      selectedClass === cls
                        ? "border-sky-400 bg-sky-500/25 text-sky-50"
                        : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                    )}
                    key={cls}
                    onClick={() => {
                      setSelectedClass(cls);
                      storeClass(storageKey, cls);
                    }}
                    type="button"
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              {pack.sittings.map((s) => {
                const mine = sitting?.date === s.date;
                const days = today ? daysUntil(s.date, today) : null;
                return (
                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2",
                      mine
                        ? "border-sky-400/60 bg-sky-500/15 text-sky-50"
                        : "border-white/10 bg-white/[0.03] text-slate-300"
                    )}
                    key={s.date}
                  >
                    <CalendarDays
                      className={cn(
                        "size-4",
                        mine ? "text-sky-300" : "text-slate-500"
                      )}
                    />
                    <div>
                      <div className="font-bold">{s.label}</div>
                      <div className="text-[11px] opacity-80">
                        {s.classes.join(" · ")}
                        {days === null ? "" : ` — ${countdownText(days)}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="font-semibold text-slate-300 text-xs">
                  Test readiness
                </span>
                <span className="font-extrabold text-2xl text-white">
                  {readiness}%
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all"
                  style={{ width: `${readiness}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {passedSkills} of {totalSkills} skills passed (scoring{" "}
                {PASS_MARK}%+ on a 5-question practice).
              </p>
            </div>

            <Link
              className="flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 px-4 py-3 text-white shadow-md transition hover:brightness-110"
              href={`/test-prep/${pack.id}/mock`}
            >
              <span className="flex items-center gap-2">
                <Trophy className="size-5" />
                <span>
                  <span className="block font-bold text-sm">
                    Full mock test
                  </span>
                  <span className="block text-[11px] opacity-90">
                    {mockQuestions} mixed questions ·{" "}
                    {mockScore
                      ? `best ${mockScore.bestScorePercent}%`
                      : "not tried yet"}
                  </span>
                </span>
              </span>
              <span className="font-bold text-xs">Start →</span>
            </Link>

            {nextSkill ? (
              <Link
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-emerald-100 transition hover:bg-emerald-500/20"
                href={`/test-prep/${pack.id}/${quizIdFor({ kind: "skill", targetId: nextSkill.id })}`}
              >
                <span className="text-xs">
                  <span className="block font-bold">Practise next</span>
                  <span className="block opacity-90">{nextSkill.title}</span>
                </span>
                <Target className="size-4 shrink-0 text-emerald-400" />
              </Link>
            ) : (
              <p className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-emerald-100 text-xs">
                Every skill passed — sit the full mock to check you're ready.
              </p>
            )}
          </div>
        </section>

        {pack.groups.map((group) => {
          const topicScore = scoreFor("topic", group.id);
          const topicQuestions = Math.max(5, group.skills.length);
          return (
            <section
              className="glass-panel overflow-hidden rounded-2xl"
              id={group.id}
              key={group.id}
            >
              <header
                className={cn(
                  "flex flex-col gap-3 bg-gradient-to-r px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between",
                  group.accentClass
                )}
              >
                <div>
                  <h2 className="font-extrabold text-lg text-white uppercase tracking-wide">
                    {group.title}
                  </h2>
                  <p className="text-white/85 text-xs">
                    {group.skills.length} skill
                    {group.skills.length === 1 ? "" : "s"} on your topic list
                    {group.resources?.map((r) => (
                      <a
                        className="ml-2 inline-flex items-center gap-1 underline decoration-white/50 hover:decoration-white"
                        href={r.url}
                        key={r.url}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <FileText className="size-3" />
                        {r.label}
                      </a>
                    ))}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ScoreBadge onAccent score={topicScore} />
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 font-bold text-slate-950 text-xs shadow-sm transition hover:bg-slate-100"
                    href={`/test-prep/${pack.id}/${quizIdFor({ kind: "topic", targetId: group.id })}`}
                  >
                    <ClipboardCheck className="size-3.5" />
                    Topic quiz · {topicQuestions} Qs
                  </Link>
                </div>
              </header>
              <ul className="grid gap-2.5 p-4">
                {group.skills.map((skill) => (
                  <SkillRow
                    index={skillNumbers.get(skill.id) ?? 0}
                    key={skill.id}
                    packId={pack.id}
                    score={scoreFor("skill", skill.id)}
                    skill={skill}
                  />
                ))}
              </ul>
            </section>
          );
        })}

        <footer className="pt-2 text-center text-slate-400 text-xs">
          Questions use fresh numbers every time and are marked on the server.
          Video and worksheet links come from your teacher's topic sheet.
        </footer>
      </main>
    </div>
  );
}
