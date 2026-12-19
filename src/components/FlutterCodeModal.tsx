import { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import {
  CLI_COMMANDS,
  FLUTTER_MAIN_DART,
  PUBSPEC_SNIPPET,
} from '../data/flutterSource';

interface FlutterCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CodeTab = 'main' | 'pubspec' | 'cli';

export function FlutterCodeModal({ isOpen, onClose }: FlutterCodeModalProps) {
  const [activeTab, setActiveTab] = useState<CodeTab>('main');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentText =
    activeTab === 'main'
      ? FLUTTER_MAIN_DART
      : activeTab === 'pubspec'
        ? PUBSPEC_SNIPPET
        : CLI_COMMANDS;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(currentText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore if clipboard blocked
    }
  }

  function handleDownloadDart() {
    const blob = new Blob([FLUTTER_MAIN_DART], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.dart';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flutter-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in flex max-h-[90vh] w-full max-w-4xl flex-col rounded-t-3xl border border-white/[0.1] bg-[#121822] p-5 sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="flutter-modal-title" className="text-lg font-semibold text-slate-100">
              Flutter Source Code (Material 3)
            </h2>
            <p className="text-xs text-slate-400">
              Complete, runnable lib/main.dart with shared_preferences persistence and zero TODOs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Flutter code modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0A0E14] p-1">
            {(
              [
                { id: 'main', label: 'lib/main.dart' },
                { id: 'pubspec', label: 'pubspec.yaml' },
                { id: 'cli', label: 'Build Commands' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setCopied(false);
                }}
                className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#00E5FF]/15 text-[#00E5FF]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 text-xs font-medium text-[#00E5FF] hover:bg-[#00E5FF]/20"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownloadDart}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
            >
              <Download className="h-3.5 w-3.5" />
              main.dart
            </button>
          </div>
        </div>

        <pre className="mt-4 min-h-0 flex-1 overflow-auto rounded-2xl border border-white/[0.08] bg-[#0A0E14] p-4 font-mono text-xs leading-relaxed text-slate-200">
          <code>{currentText}</code>
        </pre>
      </div>
    </div>
  );
}
