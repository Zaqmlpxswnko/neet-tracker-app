import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { INITIAL_CHAPTERS, SUBJECTS, type Subject } from '../data/syllabus';

interface RescueViewProps {
  completedIds: Set<string>;
  onToggleChapter: (id: string) => void;
}

export function RescueView({ completedIds, onToggleChapter }: RescueViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<'All' | Subject>('All');
  const [hideDone, setHideDone] = useState(false);

  const prerequisites = useMemo(
    () => INITIAL_CHAPTERS.filter((c) => c.classLevel === 11 && c.isPrerequisite),
    []
  );

  const totalDone = prerequisites.filter((c) => completedIds.has(c.id)).length;
  const pct = prerequisites.length === 0 ? 0 : Math.round((totalDone / prerequisites.length) * 100);

  const visible = useMemo(() => {
    return prerequisites.filter((chapter) => {
      if (subjectFilter !== 'All' && chapter.subject !== subjectFilter) return false;
      if (hideDone && completedIds.has(chapter.id)) return false;
      return true;
    });
  }, [prerequisites, subjectFilter, hideDone, completedIds]);

  return (
    <div className="space-y-5 animate-tab-fade">
      {/* Rescue Queue Header Card */}
      <section className="card-obsidian p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-100">
              Prerequisite Rescue Queue
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Essential Class 11 foundations required to understand Class 12 chapters without stalling.
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="font-mono text-2xl font-semibold text-[#7C4DFF] tabular-nums">
              {totalDone} / {prerequisites.length}
            </p>
            <p className="text-xs text-slate-400 tabular-nums">{pct}% cleared</p>
          </div>
        </div>

        <div
          className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Prerequisite rescue completion"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#00E5FF] transition-all duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        {totalDone === prerequisites.length && prerequisites.length > 0 && (
          <p className="mt-3 text-xs font-medium text-[#00E5FF]">
            All Class 11 prerequisites are cleared. You can now focus heavily on remaining backlog chapters and full mocks.
          </p>
        )}
      </section>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          {(['All', ...SUBJECTS] as const).map((subject) => {
            const active = subjectFilter === subject;
            return (
              <button
                key={subject}
                type="button"
                onClick={() => setSubjectFilter(subject)}
                className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#7C4DFF] bg-[#7C4DFF]/15 text-[#C4B5FD]'
                    : 'border-white/[0.08] bg-[#121822] text-slate-300 hover:border-white/20'
                }`}
              >
                {subject}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setHideDone((prev) => !prev)}
          className={`min-h-[38px] self-start whitespace-nowrap rounded-xl border px-3.5 text-xs font-medium transition-colors md:self-auto ${
            hideDone
              ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]'
              : 'border-white/[0.08] bg-[#121822] text-slate-300 hover:border-white/20'
          }`}
        >
          {hideDone ? 'Showing Pending Only' : 'Hide Completed'}
        </button>
      </div>

      {/* Quick Check-off Queue */}
      {visible.length === 0 ? (
        <div className="card-obsidian p-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            No pending prerequisites in this view
          </p>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter('All');
              setHideDone(false);
            }}
            className="mt-3 text-xs font-medium text-[#00E5FF] hover:underline"
          >
            Show all prerequisites
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((chapter) => {
            const checked = completedIds.has(chapter.id);
            return (
              <button
                key={chapter.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleChapter(chapter.id)}
                className={`group flex min-h-[76px] w-full items-start gap-3.5 rounded-[16px] border px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C4DFF] ${
                  checked
                    ? 'border-white/[0.06] bg-[#121822]/70'
                    : 'border-white/[0.08] bg-[#121822] hover:border-[#7C4DFF]/50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    checked
                      ? 'border-[#7C4DFF] bg-[#7C4DFF] text-white'
                      : 'border-white/30 bg-transparent group-hover:border-[#7C4DFF]'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      className={`text-sm font-medium ${
                        checked ? 'text-slate-500 line-through' : 'text-slate-100'
                      }`}
                    >
                      {chapter.title}
                    </p>
                    <span className="shrink-0 text-xs text-slate-400">
                      {chapter.subject}
                    </span>
                  </div>
                  {chapter.unlocks && (
                    <p className="mt-1 text-xs text-slate-400">
                      Unlocks: <span className="text-slate-300">{chapter.unlocks}</span>
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
