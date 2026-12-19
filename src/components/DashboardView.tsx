import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  DAILY_ROADMAP,
  EXAM_DATE,
  type MockTest,
  type TabId,
  computeStats,
} from '../data/syllabus';

interface DashboardViewProps {
  completedIds: Set<string>;
  mockTests: MockTest[];
  onNavigate: (tab: TabId) => void;
}

function getCountdownParts(target: Date) {
  const diff = Math.max(0, target.getTime() - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function DashboardView({
  completedIds,
  mockTests,
  onNavigate,
}: DashboardViewProps) {
  const [countdown, setCountdown] = useState(() => getCountdownParts(EXAM_DATE));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(EXAM_DATE));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = computeStats(completedIds, mockTests);
  const overallPct = Math.round(stats.weightedRatio * 100);
  const c12Pct = Math.round(stats.c12Ratio * 100);
  const c11Pct = Math.round(stats.c11Ratio * 100);

  // SVG circular progress ring geometry
  const ringSize = 152;
  const strokeWidth = 11;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - stats.weightedRatio);

  return (
    <div className="space-y-5 animate-tab-fade">
      {/* Hero Countdown + Weighted Overall Ring */}
      <section className="card-obsidian p-6 md:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-slate-400">
              Target exam <span aria-hidden="true">·</span> May 7, 2028
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-100 tabular-nums md:text-5xl text-balance">
              {countdown.days.toLocaleString()} Days
            </h1>
            <p className="text-sm text-slate-400 tabular-nums">
              {String(countdown.hours).padStart(2, '0')}h{' '}
              {String(countdown.minutes).padStart(2, '0')}m{' '}
              {String(countdown.seconds).padStart(2, '0')}s remaining until NEET UG 2028
            </p>
            <p className="pt-2 text-xs font-medium text-[#00E5FF]">
              Overall mastery weighted at 70% Class 12 and 30% Class 11
            </p>
          </div>

          <div className="flex items-center justify-center sm:shrink-0">
            <div className="relative flex h-[152px] w-[152px] items-center justify-center">
              <svg
                width={ringSize}
                height={ringSize}
                className="-rotate-90"
                role="img"
                aria-label={`Weighted syllabus progress ${overallPct} percent`}
              >
                <defs>
                  <linearGradient id="weightedRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00E5FF" />
                    <stop offset="100%" stopColor="#7C4DFF" />
                  </linearGradient>
                </defs>
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="url(#weightedRingGrad)"
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-3xl font-semibold text-slate-100 tabular-nums">
                  {overallPct}%
                </span>
                <span className="text-xs text-slate-400">Weighted</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Progress Cards: Class 12 (70%) and Class 11 (30%) */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card-obsidian p-5 md:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Class 12 <span aria-hidden="true">·</span> 70% weight
              </p>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-[#00E5FF] tabular-nums">
                {c12Pct}%
              </p>
            </div>
            <p className="text-xs text-slate-400 tabular-nums">
              {stats.c12Done} / {stats.c12Total} chapters
            </p>
          </div>
          <div
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]"
            role="progressbar"
            aria-valuenow={c12Pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Class 12 syllabus progress"
          >
            <div
              className="h-full rounded-full bg-[#00E5FF] transition-all duration-300 ease-out"
              style={{ width: `${c12Pct}%` }}
            />
          </div>
        </div>

        <div className="card-obsidian p-5 md:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Class 11 Backlog <span aria-hidden="true">·</span> 30% weight
              </p>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-[#7C4DFF] tabular-nums">
                {c11Pct}%
              </p>
            </div>
            <p className="text-xs text-slate-400 tabular-nums">
              {stats.c11Done} / {stats.c11Total} chapters
            </p>
          </div>
          <div
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]"
            role="progressbar"
            aria-valuenow={c11Pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Class 11 syllabus progress"
          >
            <div
              className="h-full rounded-full bg-[#7C4DFF] transition-all duration-300 ease-out"
              style={{ width: `${c11Pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Quick Stats Row */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('rescue')}
          className="card-obsidian group flex flex-col justify-between p-5 text-left transition-colors hover:border-[#7C4DFF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C4DFF]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Rescue Queue</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#7C4DFF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-100 tabular-nums md:text-3xl">
            {stats.prereqPending}
          </p>
          <span className="mt-1 text-xs text-slate-400">Pending prerequisites</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mocks')}
          className="card-obsidian group flex flex-col justify-between p-5 text-left transition-colors hover:border-[#00E5FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Best Mock</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#00E5FF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#00E5FF] tabular-nums md:text-3xl">
            {stats.bestScore === null ? '--' : stats.bestScore}
          </p>
          <span className="mt-1 text-xs text-slate-400">Out of 720 marks</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('syllabus')}
          className="card-obsidian group flex flex-col justify-between p-5 text-left transition-colors hover:border-[#00E5FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Total Syllabus</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#00E5FF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-100 tabular-nums md:text-3xl">
            {stats.totalDone}/{stats.totalChapters}
          </p>
          <span className="mt-1 text-xs text-slate-400">Chapters completed</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mocks')}
          className="card-obsidian group flex flex-col justify-between p-5 text-left transition-colors hover:border-[#7C4DFF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C4DFF]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Mock Average</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#7C4DFF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-100 tabular-nums md:text-3xl">
            {stats.avgScore === null ? '--' : stats.avgScore}
          </p>
          <span className="mt-1 text-xs text-slate-400 tabular-nums">
            Across {mockTests.length} {mockTests.length === 1 ? 'test' : 'tests'}
          </span>
        </button>
      </section>

      {/* 70:30 Daily Study Roadmap */}
      <section className="card-obsidian p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-100">
            70:30 Daily Study Roadmap
          </h2>
          <p className="text-xs text-slate-400 tabular-nums">7.75 hrs balanced daily split</p>
        </div>

        {/* Visual allocation bar */}
        <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-[70%] bg-[#00E5FF]" />
          <div className="h-full w-[30%] bg-[#7C4DFF]" />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
          <span>70% Class 12 Forward Track (5.5 hrs)</span>
          <span>30% Class 11 Recovery Track (2.25 hrs)</span>
        </div>

        <div className="mt-5 divide-y divide-white/[0.06]">
          {DAILY_ROADMAP.map((block) => (
            <div
              key={block.label}
              className="grid grid-cols-[52px_1fr_auto] items-start gap-4 py-3.5 first:pt-1 last:pb-1"
            >
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${
                  block.accent === 'cyan' ? 'text-[#00E5FF]' : 'text-[#7C4DFF]'
                }`}
              >
                {block.share}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-100">{block.label}</p>
                <p className="mt-0.5 text-xs text-slate-400">{block.focus}</p>
              </div>
              <span className="whitespace-nowrap font-mono text-xs text-slate-400 tabular-nums">
                {block.duration}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
