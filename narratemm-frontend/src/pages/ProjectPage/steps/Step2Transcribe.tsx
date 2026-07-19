import React, { useState, useEffect } from 'react';
import { Loader2, FileText, Check, RefreshCw, Wand2 } from 'lucide-react';
import { transcriptService } from '../../../services/transcriptService';
import { Button } from '../../../components/ui/Button';
import { formatDuration, countWords, countChars } from '../utils';
import type { ProcessingStepProps } from '../types';

interface Step2Props extends ProcessingStepProps {
  transcript: any;
  setTranscript: (t: any) => void;
}

export const Step2Transcribe: React.FC<Step2Props> = ({
  project, transcript, setTranscript, isProcessing, setIsProcessing,
}) => {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadExisting = async () => {
      if (transcript || !project?.id) return;
      try {
        const existing = await transcriptService.get(project.id);
        if (existing) setTranscript(existing);
      } catch {}
    };
    loadExisting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  const handleTranscribe = async () => {
    setIsProcessing(true);
    setError(null);
    setProgress(0);
    const progressInterval = setInterval(() => {
      setProgress((p) => (p < 90 ? p + 2 : p));
    }, 500);
    try {
      const response = await transcriptService.transcribe(project.id);
      clearInterval(progressInterval);
      setProgress(100);
      setTranscript(response.transcript);
    } catch (err: any) {
      clearInterval(progressInterval);
      setProgress(0);
      setError(err.response?.data?.message || err.message || 'Transcription failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!transcript?.rawText) return;
    try {
      await navigator.clipboard.writeText(transcript.rawText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = transcript.rawText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
      document.body.removeChild(textarea);
    }
  };

  // ═══════════ TRANSCRIPT READY VIEW ═══════════
  if (transcript) {
    const wordCount = countWords(transcript.rawText);
    const charCount = countChars(transcript.rawText);
    const duration = transcript.durationSeconds
      ? formatDuration(transcript.durationSeconds)
      : null;

    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-1.5">
              Step 02 · Transcribe
            </p>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Transcript
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-400">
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
              onClick={() => setTranscript(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-white hover:bg-white/[0.04] transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-transcribe
            </button>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-x-5 gap-y-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Source</span>
            <span className="text-violet-300 font-medium">
              {transcript.source === 'groq' ? 'Groq Whisper' : 'Supadata'}
            </span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Language</span>
            <span className="text-gray-300 font-mono uppercase">{transcript.language || '—'}</span>
          </div>
          {duration && (
            <>
              <span className="text-gray-800">·</span>
              <div className="flex items-center gap-1.5">
                <span className="text-gray-600">Duration</span>
                <span className="text-gray-300 font-mono">{duration}</span>
              </div>
            </>
          )}
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Words</span>
            <span className="text-gray-300 font-mono tabular-nums">{wordCount.toLocaleString()}</span>
          </div>
        </div>

        <div className="relative rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
          <div className="max-h-[240px] overflow-y-auto p-5 custom-scrollbar">
            <p className="text-gray-400/80 whitespace-pre-wrap text-[13px] leading-[1.75] selection:bg-violet-500/30 selection:text-white">
              {transcript.rawText}
            </p>
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#0a0a10] to-transparent" />
        </div>

        <p className="text-[11px] text-gray-600 text-center">
          {charCount.toLocaleString()} characters · Continue to the next step to generate a script
        </p>
      </div>
    );
  }

  // ═══════════ IDLE / PROCESSING VIEW ═══════════
  return (
    <div className="text-center py-4">
      <div className="inline-flex items-center justify-center w-12 h-12 mb-5 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30">
        {isProcessing ? (
          <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
        ) : (
          <FileText className="w-5 h-5 text-blue-400" />
        )}
      </div>

      <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3 text-violet-400">
        Step 02 · Transcribe
      </p>
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 tracking-tight">
        {isProcessing ? 'Transcribing...' : 'Transcribe Audio'}
      </h2>
      <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
        {isProcessing
          ? 'Converting your audio to text. This usually takes 1–2 minutes.'
          : "We'll use AI to convert audio into text with timestamps."}
      </p>

      {error && (
        <div className="max-w-md mx-auto mb-6 px-4 py-3 bg-red-500/[0.06] border border-red-500/30 rounded-xl">
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}

      {isProcessing ? (
        <div className="max-w-xs mx-auto">
          <div className="flex justify-between mb-2 text-[11px] font-mono">
            <span className="text-gray-500 uppercase tracking-widest">Progress</span>
            <span className="text-violet-300 font-semibold tabular-nums">{progress}%</span>
          </div>
          <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <Button onClick={handleTranscribe} leftIcon={<Wand2 className="w-4 h-4" />} size="lg">
          Start Transcription
        </Button>
      )}
    </div>
  );
};