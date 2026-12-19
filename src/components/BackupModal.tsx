import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { BackupPayload, MockTest } from '../data/syllabus';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedIds: Set<string>;
  mockTests: MockTest[];
  onImport: (rawJson: string) => string | null;
}

export function BackupModal({
  isOpen,
  onClose,
  completedIds,
  mockTests,
  onImport,
}: BackupModalProps) {
  const [pasteValue, setPasteValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const exportJson = useMemo(() => {
    const payload: BackupPayload = {
      app: 'NEET 2028 Tracker',
      version: 1,
      exportedAt: new Date().toISOString(),
      completedChapterIds: Array.from(completedIds).sort(),
      mockTests,
    };
    return JSON.stringify(payload, null, 2);
  }, [completedIds, mockTests]);

  if (!isOpen) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exportJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard copy was blocked by your browser. Download the JSON file instead.');
    }
  }

  function handleDownload() {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neet-2028-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleRestore() {
    if (!pasteValue.trim()) {
      setError('Paste a backup JSON snapshot before restoring.');
      return;
    }
    const err = onImport(pasteValue);
    if (err) {
      setError(err);
      return;
    }
    setPasteValue('');
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-xl rounded-t-3xl border border-white/[0.1] bg-[#121822] p-6 sm:rounded-3xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="backup-modal-title" className="text-lg font-semibold text-slate-100">
              Export / Import JSON
            </h2>
            <p className="text-xs text-slate-400">
              Full local backup of syllabus progress and mock test logs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Export section */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">
                Current Backup ({completedIds.size} chapters · {mockTests.length} mocks)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 text-xs font-medium text-[#00E5FF] transition-colors hover:bg-[#00E5FF]/20"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>
            <pre className="mt-2 max-h-36 overflow-auto rounded-xl border border-white/[0.08] bg-[#0A0E14] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
              {exportJson}
            </pre>
          </div>

          {/* Import section */}
          <div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-300">
                Paste JSON to Restore
              </span>
              <textarea
                rows={5}
                value={pasteValue}
                onChange={(e) => {
                  setPasteValue(e.target.value);
                  if (error) setError(null);
                }}
                placeholder='{"app":"NEET 2028 Tracker","completedChapterIds":[...],"mockTests":[...]}'
                className="w-full resize-none rounded-xl border border-white/[0.08] bg-[#0A0E14] p-3 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#00E5FF] focus:outline-none"
              />
            </label>
            {error && (
              <p className="mt-2 text-xs font-medium text-rose-400" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-white/[0.08] px-4 text-sm font-medium text-slate-300 hover:bg-white/[0.06]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleRestore}
              className="min-h-[42px] rounded-xl bg-[#00E5FF] px-5 text-sm font-semibold text-[#03181C] transition-opacity hover:opacity-90"
            >
              Restore Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
