import { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { MockTest } from '../data/syllabus';

interface MocksViewProps {
  mockTests: MockTest[];
  onAddMock: (entry: Omit<MockTest, 'id' | 'createdAt' | 'total'>) => void;
  onDeleteMock: (id: string) => void;
  isSheetOpen: boolean;
  onOpenSheet: () => void;
  onCloseSheet: () => void;
}

function todayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function MocksView({
  mockTests,
  onAddMock,
  onDeleteMock,
  isSheetOpen,
  onOpenSheet,
  onCloseSheet,
}: MocksViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state for Log Mock sheet
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayIsoDate);
  const [physics, setPhysics] = useState('');
  const [chemistry, setChemistry] = useState('');
  const [biology, setBiology] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sortedChronological = useMemo(
    () =>
      [...mockTests].sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [mockTests]
  );

  const bestScore =
    mockTests.length > 0 ? Math.max(...mockTests.map((m) => m.total)) : null;
  const avgScore =
    mockTests.length > 0
      ? Math.round(mockTests.reduce((acc, m) => acc + m.total, 0) / mockTests.length)
      : null;

  // Trend points ordered oldest -> newest for inline sparkline
  const trendData = useMemo(() => {
    return [...sortedChronological].reverse();
  }, [sortedChronological]);

  const parsedPhy = physics === '' ? 0 : Number(physics);
  const parsedChem = chemistry === '' ? 0 : Number(chemistry);
  const parsedBio = biology === '' ? 0 : Number(biology);
  const previewTotal =
    Math.min(180, Math.max(0, Number.isFinite(parsedPhy) ? parsedPhy : 0)) +
    Math.min(180, Math.max(0, Number.isFinite(parsedChem) ? parsedChem : 0)) +
    Math.min(360, Math.max(0, Number.isFinite(parsedBio) ? parsedBio : 0));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const p = Number(physics);
    const c = Number(chemistry);
    const b = Number(biology);

    if (!trimmedName) {
      setError('Enter a test name.');
      return;
    }
    if (physics.trim() === '' || !Number.isInteger(p) || p < 0 || p > 180) {
      setError('Physics score must be a whole number between 0 and 180.');
      return;
    }
    if (chemistry.trim() === '' || !Number.isInteger(c) || c < 0 || c > 180) {
      setError('Chemistry score must be a whole number between 0 and 180.');
      return;
    }
    if (biology.trim() === '' || !Number.isInteger(b) || b < 0 || b > 360) {
      setError('Biology score must be a whole number between 0 and 360.');
      return;
    }

    onAddMock({
      name: trimmedName,
      date: date || todayIsoDate(),
      physics: p,
      chemistry: c,
      biology: b,
      note: note.trim(),
    });

    setName('');
    setDate(todayIsoDate());
    setPhysics('');
    setChemistry('');
    setBiology('');
    setNote('');
    setError(null);
    onCloseSheet();
  }

  return (
    <div className="space-y-5 animate-tab-fade">
      {/* Summary Header */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-obsidian p-5">
          <p className="text-xs font-medium text-slate-400">Best Score</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold text-[#00E5FF] tabular-nums">
            {bestScore === null ? '--' : `${bestScore}`}
            {bestScore !== null && (
              <span className="ml-1 text-sm font-normal text-slate-400">/720</span>
            )}
          </p>
        </div>
        <div className="card-obsidian p-5">
          <p className="text-xs font-medium text-slate-400">Average Score</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold text-slate-100 tabular-nums">
            {avgScore === null ? '--' : `${avgScore}`}
            {avgScore !== null && (
              <span className="ml-1 text-sm font-normal text-slate-400">/720</span>
            )}
          </p>
        </div>
        <div className="card-obsidian p-5">
          <p className="text-xs font-medium text-slate-400">Logged Mocks</p>
          <p className="mt-1.5 font-mono text-3xl font-semibold text-[#7C4DFF] tabular-nums">
            {mockTests.length}
          </p>
        </div>
      </section>

      {/* Score Trend Sparkline when 2+ mocks exist */}
      {trendData.length >= 2 && (
        <section className="card-obsidian p-5">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-slate-100">Score Trend (720 Scale)</h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {trendData[0].date} to {trendData[trendData.length - 1].date}
            </span>
          </div>
          <ScoreTrendChart entries={trendData} />
        </section>
      )}

      {/* Chronological Test Cards */}
      {sortedChronological.length === 0 ? (
        <section className="card-obsidian flex flex-col items-center justify-center px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-slate-100">
            No mock tests logged yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">
            Record your Physics (/180), Chemistry (/180), and Biology (/360) scores along with revision mistakes to track progress toward 650+.
          </p>
          <button
            type="button"
            onClick={onOpenSheet}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#00E5FF] px-5 text-sm font-semibold text-[#03181C] transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Log First Mock
          </button>
        </section>
      ) : (
        <section className="space-y-3">
          {sortedChronological.map((mock) => {
            const phyPct = Math.round((mock.physics / 180) * 100);
            const chemPct = Math.round((mock.chemistry / 180) * 100);
            const bioPct = Math.round((mock.biology / 360) * 100);
            const totalPct = Math.round((mock.total / 720) * 100);

            return (
              <article key={mock.id} className="card-obsidian p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-slate-100">
                      {mock.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                      {mock.date} <span aria-hidden="true">·</span> {totalPct}% accuracy
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <span className="font-mono text-2xl font-semibold text-[#00E5FF] tabular-nums">
                        {mock.total}
                      </span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        /720
                      </span>
                    </div>

                    {confirmDeleteId === mock.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteMock(mock.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[34px] rounded-lg bg-rose-500/20 px-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/30"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[34px] rounded-lg border border-white/[0.08] px-2.5 text-xs text-slate-300 hover:bg-white/[0.06]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(mock.id)}
                        aria-label={`Delete ${mock.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Subject Breakdown Bars */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <SubjectBar label="Physics" score={mock.physics} max={180} pct={phyPct} color="#00E5FF" />
                  <SubjectBar label="Chemistry" score={mock.chemistry} max={180} pct={chemPct} color="#7C4DFF" />
                  <SubjectBar label="Biology" score={mock.biology} max={360} pct={bioPct} color="#38BDF8" />
                </div>

                {mock.note && (
                  <div className="mt-4 border-t border-white/[0.06] pt-3.5">
                    <p className="text-xs font-medium text-slate-400">Mistake & Revision Note</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-200">
                      {mock.note}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Log Mock Bottom Sheet / Modal */}
      {isSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-mock-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseSheet();
          }}
        >
          <div className="animate-modal-in w-full max-w-lg rounded-t-3xl border border-white/[0.1] bg-[#121822] p-6 sm:rounded-3xl">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 id="log-mock-title" className="text-lg font-semibold text-slate-100">
                  Log Mock Test
                </h2>
                <p className="text-xs text-slate-400">Auto-calculated on the 720-mark NEET scale</p>
              </div>
              <button
                type="button"
                onClick={onCloseSheet}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_150px]">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Test Name
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Minor Test 04"
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0E14] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Date
                  </span>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0E14] px-3 text-sm text-slate-100 focus:border-[#00E5FF] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Physics (/180)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    inputMode="numeric"
                    value={physics}
                    onChange={(e) => setPhysics(e.target.value)}
                    placeholder="0"
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0E14] px-3 font-mono text-sm text-slate-100 tabular-nums focus:border-[#00E5FF] focus:outline-none"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Chem (/180)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    inputMode="numeric"
                    value={chemistry}
                    onChange={(e) => setChemistry(e.target.value)}
                    placeholder="0"
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0E14] px-3 font-mono text-sm text-slate-100 tabular-nums focus:border-[#7C4DFF] focus:outline-none"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-300">
                    Bio (/360)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={360}
                    inputMode="numeric"
                    value={biology}
                    onChange={(e) => setBiology(e.target.value)}
                    placeholder="0"
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0E14] px-3 font-mono text-sm text-slate-100 tabular-nums focus:border-[#38BDF8] focus:outline-none"
                    required
                  />
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0E14] px-4 py-3">
                <span className="text-xs text-slate-400">Calculated Total</span>
                <span className="font-mono text-lg font-semibold text-[#00E5FF] tabular-nums">
                  {previewTotal} / 720
                </span>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-300">
                  Mistake & Revision Note
                </span>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="List silly errors, skipped NCERT lines, or weak chapters to revise..."
                  className="w-full resize-none rounded-xl border border-white/[0.08] bg-[#0A0E14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none"
                />
              </label>

              {error && (
                <p className="text-xs font-medium text-rose-400" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onCloseSheet}
                  className="min-h-[44px] rounded-xl border border-white/[0.08] px-4 text-sm font-medium text-slate-300 hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#00E5FF] px-5 text-sm font-semibold text-[#03181C] transition-opacity hover:opacity-90"
                >
                  Save Mock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SubjectBar({
  label,
  score,
  max,
  pct,
  color,
}: {
  label: string;
  score: number;
  max: number;
  pct: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-200 tabular-nums">
          {score}/{max}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function ScoreTrendChart({ entries }: { entries: MockTest[] }) {
  const width = 640;
  const height = 140;
  const padX = 20;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = entries.map((entry, idx) => {
    const x =
      entries.length === 1
        ? width / 2
        : padX + (idx / (entries.length - 1)) * innerW;
    const y = padY + (1 - entry.total / 720) * innerH;
    return { x, y, entry };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const area = `${points[0].x},${height - padY} ${polyline} ${
    points[points.length - 1].x
  },${height - padY}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-36 w-full"
      role="img"
      aria-label="Mock test score trend chart out of 720"
    >
      <defs>
        <linearGradient id="trendAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[180, 360, 540, 720].map((mark) => {
        const y = padY + (1 - mark / 720) * innerH;
        return (
          <g key={mark}>
            <line
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
            <text
              x={padX}
              y={y - 4}
              fill="rgba(148,163,184,0.65)"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {mark}
            </text>
          </g>
        );
      })}
      <polygon points={area} fill="url(#trendAreaGrad)" />
      <polyline
        fill="none"
        stroke="#00E5FF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polyline}
      />
      {points.map((p) => (
        <g key={p.entry.id}>
          <circle
            cx={p.x}
            cy={p.y}
            r="4"
            fill="#0A0E14"
            stroke="#00E5FF"
            strokeWidth="2"
          />
          <title>
            {p.entry.name}: {p.entry.total}/720 ({p.entry.date})
          </title>
        </g>
      ))}
    </svg>
  );
}
