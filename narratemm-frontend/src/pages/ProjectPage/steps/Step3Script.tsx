import React, { useState, useEffect } from 'react';
import { Loader2, Check, RefreshCw, Wand2, Sparkles, AlertCircle } from 'lucide-react';
import { scriptService } from '../../../services/scriptService';
import { Button } from '../../../components/ui/Button';
import { isBurmese, countWords, countChars } from '../utils';
import type { ProcessingStepProps } from '../types';

interface Step3Props extends ProcessingStepProps {
  script: any;
  setScript: (s: any) => void;
  editedContent: string;
  setEditedContent: (v: string) => void;
}

export const Step3Script: React.FC<Step3Props> = ({
  project, script, setScript, editedContent, setEditedContent, isProcessing, setIsProcessing,
}) => {
  const [style, setStyle] = useState<'dramatic' | 'casual' | 'spoiler' | 'hype'>('dramatic');
  const [language, setLanguage] = useState<'myanmar' | 'english' | 'both'>('myanmar');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);

  const styles = [
    { value: 'dramatic', label: 'Dramatic',     emoji: '🎭', desc: 'Intense & cinematic' },
    { value: 'casual',   label: 'Casual',       emoji: '💬', desc: 'Friendly & relaxed' },
    { value: 'spoiler',  label: 'Spoiler-free', emoji: '🤫', desc: 'Tease without revealing' },
    { value: 'hype',     label: 'Hype',         emoji: '🔥', desc: 'Maximum energy' },
  ] as const;

  const languages = [
    { value: 'myanmar', label: 'Burmese',   short: 'MM',    native: 'မြန်မာ' },
    { value: 'english', label: 'English',   short: 'EN',    native: 'English' },
    { value: 'both',    label: 'Bilingual', short: 'MM+EN', native: 'Both' },
  ] as const;

  useEffect(() => {
    const loadExisting = async () => {
      if (script || !project?.id) return;
      try {
        const existing = await scriptService.get(project.id);
        if (existing) {
          setScript(existing);
          setEditedContent(existing.content);
          setStyle(existing.style as any);
          setLanguage(existing.language as any);
        }
      } catch {}
    };
    loadExisting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  useEffect(() => {
    if (script?.content && !editedContent) setEditedContent(script.content);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script?.id]);

  useEffect(() => {
    if (!script || editedContent === script.content) return;
    const timer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await scriptService.update(project.id, editedContent);
        setScript({ ...script, content: editedContent });
      } catch {} finally { setIsSaving(false); }
    }, 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedContent, project?.id]);

  const handleGenerate = async () => {
    setIsProcessing(true);
    setError(null);
    setProgress(0);
    const progressInterval = setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.random() * 4 + 1 : p));
    }, 400);
    try {
      const generated = await scriptService.generate(project.id, style, language);
      clearInterval(progressInterval);
      setProgress(100);
      setScript(generated);
      setEditedContent(generated.content);
    } catch (err: any) {
      clearInterval(progressInterval);
      setProgress(0);
      setError(err.response?.data?.message || err.message || 'Script generation failed');
    } finally { setIsProcessing(false); }
  };

  const handleCopy = async () => {
    if (!editedContent) return;
    try {
      await navigator.clipboard.writeText(editedContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const activeStyle = styles.find((s) => s.value === style)!;
  const activeLanguage = languages.find((l) => l.value === language)!;
  const wordCount = countWords(editedContent);
  const charCount = countChars(editedContent);

  // ═══════════ SCRIPT READY VIEW ═══════════
  if (script) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-1.5">
              Step 03 · Script
            </p>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Recap Script
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-400">
                <span className="w-1 h-1 rounded-full bg-emerald-400" />
                Complete
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                copied ? 'text-emerald-400' : 'text-gray-500 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  Copied
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Copy
                </>
              )}
            </button>

            <button
              onClick={() => { setScript(null); setEditedContent(''); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-white hover:bg-white/[0.04] transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </button>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-x-5 gap-y-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Style</span>
            <span className="inline-flex items-center gap-1 text-violet-300 font-medium">
              <span className="text-sm">{activeStyle.emoji}</span>
              {activeStyle.label}
            </span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Language</span>
            <span className="text-gray-300 font-mono uppercase">{activeLanguage.short}</span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Words</span>
            <span className="text-gray-300 font-mono tabular-nums">{wordCount.toLocaleString()}</span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Chars</span>
            <span className="text-gray-300 font-mono tabular-nums">{charCount.toLocaleString()}</span>
          </div>
        </div>

        <div className="relative rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden transition-all focus-within:border-violet-500/40 focus-within:ring-4 focus-within:ring-violet-500/[0.06]">
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className={`
              w-full h-[240px] bg-transparent p-5 text-[13px] resize-none focus:outline-none transition-all leading-[1.75] custom-scrollbar selection:bg-violet-500/30 selection:text-white
              ${isBurmese(editedContent)
                ? 'font-burmese text-gray-400/90 leading-[2]'
                : 'text-gray-400/80'
              }
            `}
            placeholder="Your script will appear here..."
          />
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#0a0a10] to-transparent" />
        </div>

        <p className="text-[11px] text-gray-600 text-center">
          {isSaving ? (
            <span className="text-violet-300 inline-flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" />
              Auto-saving...
            </span>
          ) : editedContent !== script.content ? (
            <span className="text-yellow-400/80 inline-flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-yellow-400 animate-pulse" />
              Unsaved changes · Auto-saves in a moment
            </span>
          ) : (
            <>{charCount.toLocaleString()} characters · Continue to the next step to generate voice-over</>
          )}
        </p>
      </div>
    );
  }

  // ═══════════ IDLE / PROCESSING VIEW ═══════════
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-2">
          Step 03 · Script
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {isProcessing ? 'Writing your script…' : 'Generate recap script'}
        </h2>
        <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
          {isProcessing
            ? 'Gemini AI is crafting an engaging recap from your transcript.'
            : 'Choose a style and language — AI will write it for you.'}
        </p>
      </div>

      {isProcessing ? (
        <div className="space-y-4 py-6">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500 font-mono uppercase tracking-widest">Generating</span>
            <span className="text-violet-300 font-mono font-semibold tabular-nums">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-violet-500 rounded-full transition-all duration-500 relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 animate-shimmer" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-x-4 pt-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">Style</span>
              <span className="inline-flex items-center gap-1 text-violet-300 font-medium">
                <span>{activeStyle.emoji}</span>
                {activeStyle.label}
              </span>
            </div>
            <span className="text-gray-800">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">Language</span>
              <span className="text-gray-300 font-mono uppercase">{activeLanguage.short}</span>
            </div>
          </div>

          <p className="text-[11px] text-gray-600 text-center pt-2">
            Usually takes 10–30 seconds
          </p>
        </div>
      ) : (
        <>
          {/* STYLE */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Style
              </label>
              <span className="text-[10px] text-gray-600 font-mono">{styles.length} options</span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {styles.map((s) => {
                const isActive = style === s.value;
                return (
                  <button
                    key={s.value}
                    onClick={() => setStyle(s.value)}
                    className={`
                      group relative px-3.5 py-3 rounded-xl border text-left transition-all duration-200
                      ${isActive
                        ? 'border-violet-500/50 bg-violet-500/[0.08]'
                        : 'border-white/[0.06] bg-transparent hover:bg-white/[0.02] hover:border-white/[0.12]'
                      }
                    `}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`text-lg transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                        {s.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className={`text-[13px] font-semibold leading-tight ${isActive ? 'text-white' : 'text-gray-300'}`}>
                          {s.label}
                        </div>
                        <div className={`text-[10px] mt-0.5 truncate ${isActive ? 'text-violet-300/70' : 'text-gray-600'}`}>
                          {s.desc}
                        </div>
                      </div>
                    </div>

                    <div className={`absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-gradient-to-r from-transparent via-violet-400 to-transparent transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* LANGUAGE */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Language
              </label>
              <span className="text-[10px] text-gray-600 font-mono truncate ml-2">
                {activeLanguage.native}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              {languages.map((l) => {
                const isActive = language === l.value;
                return (
                  <button
                    key={l.value}
                    onClick={() => setLanguage(l.value)}
                    className={`
                      relative px-2 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-all min-w-0
                      ${isActive
                        ? 'bg-violet-500/15 text-white shadow-sm'
                        : 'text-gray-500 hover:text-gray-300'
                      }
                    `}
                  >
                    <span className="flex items-center justify-center gap-1.5 min-w-0">
                      <span className="font-mono flex-shrink-0">{l.short}</span>
                      <span className="text-gray-700 hidden sm:inline">·</span>
                      <span className={`hidden sm:inline truncate ${isActive ? 'text-violet-300' : 'text-gray-500'}`}>
                        {l.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
            <div className="text-[11px] text-gray-500 flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-violet-400" />
              <span>Powered by <span className="text-gray-300 font-medium">Gemini AI</span></span>
            </div>

            <Button
              onClick={handleGenerate}
              leftIcon={<Wand2 className="w-4 h-4" />}
              size="md"
            >
              Generate Script
            </Button>
          </div>
        </>
      )}
    </div>
  );
};