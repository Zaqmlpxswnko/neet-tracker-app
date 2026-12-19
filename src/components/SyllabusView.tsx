import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import {
  INITIAL_CHAPTERS,
  SUBJECTS,
  type ClassLevel,
  type Subject,
} from '../data/syllabus';

interface SyllabusViewProps {
  completedIds: Set<string>;
  onToggleChapter: (id: string) => void;
}

export function SyllabusView({
  completedIds,
  onToggleChapter,
}: SyllabusViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<'All' | Subject>('All');
  const [classFilter, setClassFilter] = useState<'all' | ClassLevel>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INITIAL_CHAPTERS.filter((chapter) => {
      if (selectedSubject !== 'All' && chapter.subject !== selectedSubject) {
        return false;
      }
      if (classFilter !== 'all' && chapter.classLevel !== classFilter) {
        return false;
      }
      if (q && !chapter.title.toLowerCase().includes(q) && !chapter.subject.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [selectedSubject, classFilter, query]);

  const doneInView = filtered.filter((c) => completedIds.has(c.id)).length;
  const pctInView = filtered.length === 0 ? 0 : Math.round((doneInView / filtered.length) * 100);

  return (
    <div className="space-y-4 animate-tab-fade">
      {/* Horizontal Subject Filter Chips */}
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0">
        {(['All', ...SUBJECTS] as const).map((subject) => {
          const active = selectedSubject === subject;
          return (
            <button
              key={subject}
              type="button"
              onClick={() => setSelectedSubject(subject)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] ${
                active
                  ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]'
                  : 'border-white/[0.08] bg-[#121822] text-slate-300 hover:border-white/20 hover:text-white'
              }`}
            >
              {subject}
            </button>
          );
        })}
      </div>

      {/* Toolbar: Search + Class Level Toggle + Summary */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters..."
            aria-label="Search syllabus chapters"
            className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#121822] pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#121822] p-1">
            {(
              [
                { value: 'all', label: 'All Classes' },
                { value: 12, label: 'Class 12' },
                { value: 11, label: 'Class 11' },
              ] as const
            ).map((option) => {
              const active = classFilter === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => setClassFilter(option.value)}
                  className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors ${
                    active
                      ? option.value === 11
                        ? 'bg-[#7C4DFF]/20 text-[#C4B5FD]'
                        : 'bg-[#00E5FF]/15 text-[#00E5FF]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <span className="whitespace-nowrap font-mono text-xs text-slate-400 tabular-nums">
            {doneInView} / {filtered.length} done ({pctInView}%)
          </span>
        </div>
      </div>

      {/* Chapter List */}
      {filtered.length === 0 ? (
        <div className="card-obsidian p-10 text-center">
          <p className="text-sm font-medium text-slate-200">No chapters match your filters</p>
          <button
            type="button"
            onClick={() => {
              setSelectedSubject('All');
              setClassFilter('all');
              setQuery('');
            }}
            className="mt-3 text-xs font-medium text-[#00E5FF] hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          {filtered.map((chapter) => {
            const checked = completedIds.has(chapter.id);
            const isClass12 = chapter.classLevel === 12;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onToggleChapter(chapter.id)}
                role="checkbox"
                aria-checked={checked}
                className={`group flex min-h-[68px] w-full items-start gap-3.5 rounded-[16px] border px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] ${
                  checked
                    ? 'border-white/[0.06] bg-[#121822]/70'
                    : 'border-white/[0.08] bg-[#121822] hover:border-white/20'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    checked
                      ? isClass12
                        ? 'border-[#00E5FF] bg-[#00E5FF] text-[#03181C]'
                        : 'border-[#7C4DFF] bg-[#7C4DFF] text-white'
                      : 'border-white/30 bg-transparent group-hover:border-white/60'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium leading-snug ${
                      checked ? 'text-slate-500 line-through' : 'text-slate-100'
                    }`}
                  >
                    {chapter.title}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                    <span>{chapter.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isClass12 ? 'text-[#00E5FF]' : 'text-[#A78BFA]'}>
                      Class {chapter.classLevel}
                    </span>
                    {chapter.isPrerequisite && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#C4B5FD]">Prerequisite</span>
                      </>
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
