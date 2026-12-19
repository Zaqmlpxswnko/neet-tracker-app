import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownUp,
  BarChart3,
  BookOpen,
  Code2,
  LayoutDashboard,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import {
  INITIAL_CHAPTERS,
  STORAGE_KEY,
  type MockTest,
  type TabId,
} from './data/syllabus';
import { DashboardView } from './components/DashboardView';
import { SyllabusView } from './components/SyllabusView';
import { RescueView } from './components/RescueView';
import { MocksView } from './components/MocksView';
import { BackupModal } from './components/BackupModal';
import { FlutterCodeModal } from './components/FlutterCodeModal';

interface PersistedState {
  completedChapterIds: string[];
  mockTests: MockTest[];
}

const VALID_IDS = new Set(INITIAL_CHAPTERS.map((c) => c.id));

function sanitizeMock(raw: unknown): MockTest | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const clamp = (val: unknown, max: number) => {
    const n = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(n)) return 0;
    return Math.min(max, Math.max(0, Math.round(n)));
  };
  const physics = clamp(obj.physics, 180);
  const chemistry = clamp(obj.chemistry, 180);
  const biology = clamp(obj.biology, 360);
  const rawDate =
    typeof obj.date === 'string'
      ? obj.date.slice(0, 10)
      : typeof obj.dateIso === 'string'
        ? obj.dateIso.slice(0, 10)
        : new Date().toISOString().slice(0, 10);

  return {
    id:
      typeof obj.id === 'string' && obj.id
        ? obj.id
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : 'Untitled Mock',
    date: rawDate,
    physics,
    chemistry,
    biology,
    total: physics + chemistry + biology,
    note: typeof obj.note === 'string' ? obj.note : '',
    createdAt:
      typeof obj.createdAt === 'string'
        ? obj.createdAt
        : typeof obj.dateIso === 'string'
          ? obj.dateIso
          : new Date().toISOString(),
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedChapterIds: [], mockTests: [] };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const completedChapterIds = Array.isArray(parsed.completedChapterIds)
      ? parsed.completedChapterIds.filter(
          (id): id is string => typeof id === 'string' && VALID_IDS.has(id)
        )
      : [];
    const mockTests = Array.isArray(parsed.mockTests)
      ? parsed.mockTests.map(sanitizeMock).filter((m): m is MockTest => m !== null)
      : [];
    return { completedChapterIds, mockTests };
  } catch {
    return { completedChapterIds: [], mockTests: [] };
  }
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'syllabus', label: 'Syllabus', icon: BookOpen },
  { id: 'rescue', label: 'Rescue', icon: ShieldAlert },
  { id: 'mocks', label: 'Mocks', icon: BarChart3 },
];

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    () => new Set(initial.completedChapterIds)
  );
  const [mockTests, setMockTests] = useState<MockTest[]>(initial.mockTests);
  const [isMockSheetOpen, setIsMockSheetOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isFlutterOpen, setIsFlutterOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist immediately to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        completedChapterIds: Array.from(completedIds).sort(),
        mockTests,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [completedIds, mockTests]);

  const handleToggleChapter = useCallback((id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleAddMock = useCallback(
    (entry: Omit<MockTest, 'id' | 'createdAt' | 'total'>) => {
      const newMock: MockTest = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        total: entry.physics + entry.chemistry + entry.biology,
        createdAt: new Date().toISOString(),
      };
      setMockTests((prev) => [newMock, ...prev]);
      showToast(`Logged ${newMock.name} (${newMock.total}/720)`);
    },
    [showToast]
  );

  const handleDeleteMock = useCallback(
    (id: string) => {
      setMockTests((prev) => prev.filter((m) => m.id !== id));
      showToast('Mock test deleted');
    },
    [showToast]
  );

  const handleImportJson = useCallback(
    (rawJson: string): string | null => {
      try {
        const parsed = JSON.parse(rawJson.trim()) as unknown;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return 'Backup JSON must be an object.';
        }
        const obj = parsed as Record<string, unknown>;
        const nextCompleted = new Set<string>();
        if (Array.isArray(obj.completedChapterIds)) {
          for (const id of obj.completedChapterIds) {
            if (typeof id === 'string' && VALID_IDS.has(id)) {
              nextCompleted.add(id);
            }
          }
        }
        const nextMocks = Array.isArray(obj.mockTests)
          ? obj.mockTests.map(sanitizeMock).filter((m): m is MockTest => m !== null)
          : [];

        setCompletedIds(nextCompleted);
        setMockTests(nextMocks);
        showToast(
          `Restored ${nextCompleted.size} chapters and ${nextMocks.length} mocks`
        );
        return null;
      } catch (err) {
        return err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON format.';
      }
    },
    [showToast]
  );

  return (
    <div className="min-h-screen bg-[#0A0E14] text-slate-100">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0A0E14]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 md:h-16 md:px-6">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-100 md:text-lg"
          >
            NEET 2028 Tracker
          </button>

          {/* Zone 2: Desktop 4-tab typography navigation */}
          <nav
            className="hidden items-center gap-7 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors ${
                    active ? 'text-[#00E5FF]' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#00E5FF]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Action triggers (JSON Backup & Flutter Source) */}
          <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={() => setIsFlutterOpen(true)}
              aria-label="View Flutter main.dart source code"
              title="Flutter Source (main.dart)"
              className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#121822] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#7C4DFF]/50 hover:text-white md:px-3"
            >
              <Code2 className="h-4 w-4 text-[#7C4DFF]" />
              <span className="hidden sm:inline">Flutter Code</span>
            </button>

            <button
              type="button"
              onClick={() => setIsBackupOpen(true)}
              aria-label="Export or Import JSON backup"
              title="Export / Import JSON"
              className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-2.5 text-xs font-medium text-[#00E5FF] transition-colors hover:bg-[#00E5FF]/20 md:px-3"
            >
              <ArrowDownUp className="h-4 w-4" />
              <span className="hidden sm:inline">JSON</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-6 md:pb-16 md:pt-7">
        {activeTab === 'dashboard' && (
          <DashboardView
            completedIds={completedIds}
            mockTests={mockTests}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'syllabus' && (
          <SyllabusView
            completedIds={completedIds}
            onToggleChapter={handleToggleChapter}
          />
        )}
        {activeTab === 'rescue' && (
          <RescueView
            completedIds={completedIds}
            onToggleChapter={handleToggleChapter}
          />
        )}
        {activeTab === 'mocks' && (
          <MocksView
            mockTests={mockTests}
            onAddMock={handleAddMock}
            onDeleteMock={handleDeleteMock}
            isSheetOpen={isMockSheetOpen}
            onOpenSheet={() => setIsMockSheetOpen(true)}
            onCloseSheet={() => setIsMockSheetOpen(false)}
          />
        )}
      </main>

      {/* Floating Action Button on Mocks Tab */}
      {activeTab === 'mocks' && (
        <button
          type="button"
          onClick={() => setIsMockSheetOpen(true)}
          className="fixed bottom-20 right-4 z-30 inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#00E5FF] px-5 text-sm font-semibold text-[#03181C] shadow-lg shadow-[#00E5FF]/20 transition-transform active:scale-95 hover:opacity-95 md:bottom-8 md:right-8"
        >
          <Plus className="h-5 w-5" />
          Log Mock
        </button>
      )}

      {/* Mobile Bottom NavigationBar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#121822]/95 backdrop-blur-md pb-safe md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 focus-visible:outline-none"
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-[#00E5FF]/18 text-[#00E5FF]' : 'text-slate-400'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                </span>
                <span
                  className={`text-[11px] font-medium leading-none ${
                    active ? 'text-[#00E5FF]' : 'text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        completedIds={completedIds}
        mockTests={mockTests}
        onImport={handleImportJson}
      />

      <FlutterCodeModal
        isOpen={isFlutterOpen}
        onClose={() => setIsFlutterOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-xl border border-white/[0.12] bg-[#171F2C] px-4 py-2.5 text-xs font-medium text-slate-100 shadow-xl md:bottom-8"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
