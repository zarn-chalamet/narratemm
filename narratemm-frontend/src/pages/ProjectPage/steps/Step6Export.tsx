import React, { useState, useEffect, useRef } from 'react';
import {
  Loader2, RefreshCw, Play, Sparkles, AlertCircle,
  Film, Type, Image as ImageIcon, Volume2, Sliders,
} from 'lucide-react';
import { exportService } from '../../../services/exportService';
import { Button } from '../../../components/ui/Button';
import { startExportWatcher, useExportStatus } from '../../../components/hooks/useExportWatcher';
import { ExportDoneView } from '../components/ExportDoneView';
import { formatElapsed } from '../utils';
import type { ExportSettings } from '../types';

interface Step6ExportProps {
  project: any;
  exportSettings: any;
  exportJob: any;
  setExportJob: (job: any) => void;
  updateProgress?: (p: number) => void;
}

export const Step6Export: React.FC<Step6ExportProps> = ({
  project, exportSettings, exportJob, setExportJob,
}) => {
  const [isStarting, setIsStarting] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const liveStatus = useExportStatus(exportJob?.id);

  useEffect(() => {
    if (!liveStatus || !exportJob?.id) return;
    setExportJob((prev: any) => ({
      ...prev,
      status: liveStatus.type === 'export-done' ? 'done' :
              liveStatus.type === 'export-failed' ? 'failed' : 'processing',
      progress: liveStatus.metadata?.progress ?? prev.progress,
      errorMessage: liveStatus.type === 'export-failed' ? liveStatus.message : prev.errorMessage,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveStatus?.type, liveStatus?.metadata?.progress]);

  useEffect(() => {
    let cancelled = false;
    const loadExistingJob = async () => {
      if (!project?.id || exportJob) return;
      try {
        const latestJob = await exportService.getLatest(project.id);
        if (cancelled) return;
        if (latestJob && latestJob.status === 'done') {
          setExportJob(latestJob);
        }
      } catch { /* no previous export */ }
    };
    loadExistingJob();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  const isActiveRef = useRef(false);
  useEffect(() => {
    const shouldRun = exportJob?.status === 'processing' || isStarting;
    if (!shouldRun) {
      if (isActiveRef.current) {
        isActiveRef.current = false;
        queueMicrotask(() => setElapsedTime(0));
      }
      return;
    }
    isActiveRef.current = true;
    const timer = setInterval(() => setElapsedTime((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [exportJob?.status, isStarting]);

  const handleStartExport = async () => {
    setIsStarting(true);
    const settingsToSend: ExportSettings = {
      aspectRatio: exportSettings.aspectRatio || project.aspectRatio || '9:16',
      logoPath: exportSettings.logoPath,
      logoPosition: exportSettings.logoPosition,
      logoX: exportSettings.logoX,
      logoY: exportSettings.logoY,
      logoSize: exportSettings.logoSize,
      logoOpacity: exportSettings.logoOpacity,
      subtitleEnabled: exportSettings.subtitleEnabled,
      subtitleFont: exportSettings.subtitleFont,
      subtitleSize: exportSettings.subtitleSize,
      audioMix: exportSettings.audioMix,
      subtitleLanguage: exportSettings.subtitleLanguage || 'burmese',
      subtitleX: exportSettings.subtitleX,
      subtitleY: exportSettings.subtitleY,
      subtitleWidth: exportSettings.subtitleWidth,
      subtitleFontColor: exportSettings.subtitleFontColor,
      subtitleBgColor: exportSettings.subtitleBgColor,
      subtitleBorderStyle: exportSettings.subtitleBorderStyle,
      subtitleOutlineColor: exportSettings.subtitleOutlineColor,
      subtitleOutlineWidth: exportSettings.subtitleOutlineWidth,
    };

    try {
      const job = await exportService.start(project.id, settingsToSend);
      setExportJob(job);
      startExportWatcher(job.id, project.id, project.title || 'Untitled Project');
    } catch (err: any) {
      setExportJob({
        status: 'failed',
        progress: 0,
        errorMessage: err.response?.data?.message || err.message || 'Export failed',
      });
    } finally {
      setIsStarting(false);
    }
  };

  const handleDownload = () => {
    if (!exportJob?.id) return;
    const url = exportService.getDownloadUrl(exportJob.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title || 'export'}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ═══════════ DONE ═══════════
  if (exportJob?.status === 'done') {
    return (
      <ExportDoneView
        exportJob={exportJob}
        exportSettings={exportSettings}
        project={project}
        onDownload={handleDownload}
        onReExport={() => setExportJob(null)}
      />
    );
  }

  // ═══════════ FAILED ═══════════
  if (exportJob?.status === 'failed') {
    return (
      <div className="space-y-5 animate-fade-in">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400 mb-2">
            Step 06 · Export
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Export Failed
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/25 text-[10px] font-semibold text-red-400">
              <span className="w-1 h-1 rounded-full bg-red-400" />
              Error
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3.5 p-4 bg-red-500/[0.04] border border-red-500/20 rounded-2xl">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <AlertCircle className="w-4 h-4 text-red-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-red-300 font-medium mb-1">Something went wrong</p>
            <p className="text-xs text-red-400/70 leading-relaxed">
              {exportJob.errorMessage || 'An unknown error occurred during video rendering. Please try again.'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
          <p className="text-[11px] text-gray-600">
            Your settings are preserved — just hit retry
          </p>
          <Button
            onClick={() => setExportJob(null)}
            leftIcon={<RefreshCw className="w-4 h-4" />}
            size="md"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // ═══════════ PROCESSING ═══════════
  if (isStarting || exportJob?.status === 'processing') {
    const progress = exportJob?.progress ?? 0;
    const isInitializing = isStarting && !exportJob;

    const getEstimateText = () => {
      if (isInitializing) return 'Preparing pipeline…';
      if (progress < 10) return 'Warming up FFmpeg…';
      if (progress < 30) return 'Rendering subtitle overlays…';
      if (progress < 60) return 'Compositing video layers…';
      if (progress < 80) return 'Mixing audio tracks…';
      if (progress < 95) return 'Finalizing output…';
      return 'Almost there…';
    };

    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-2">
            Step 06 · Export
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {isInitializing ? 'Initializing export…' : 'Rendering your video'}
          </h2>
          <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
            FFmpeg is combining video, voice-over, subtitles, and watermark into one file.
          </p>
        </div>

        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40" cy="40" r="34"
                    fill="none"
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="40" cy="40" r="34"
                    fill="none"
                    stroke="url(#progress-gradient)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - (isInitializing ? 0 : progress / 100))}`}
                    className="transition-all duration-700 ease-out"
                  />
                  <defs>
                    <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#d946ef" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {isInitializing ? (
                    <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
                  ) : (
                    <span className="text-xl font-bold text-white font-mono tabular-nums">
                      {progress}
                      <span className="text-xs text-gray-500">%</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-semibold mb-1">{getEstimateText()}</p>
                <div className="flex items-center gap-3 text-[11px] text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <span className="relative flex w-1.5 h-1.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
                    </span>
                    Processing
                  </span>
                  <span className="text-gray-700">·</span>
                  <span className="font-mono tabular-nums text-violet-300">
                    {formatElapsed(elapsedTime)}
                  </span>
                  <span className="text-gray-700">·</span>
                  <span>elapsed</span>
                </div>
              </div>
            </div>

            <div>
              <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                {isInitializing ? (
                  <div className="h-full w-full relative overflow-hidden rounded-full">
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-500/40 via-fuchsia-500/60 to-violet-500/40 animate-pulse" />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                  </div>
                ) : (
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-700 ease-out relative overflow-hidden"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 bg-white/[0.015] border-t border-white/[0.04]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-300 font-medium">Estimated time: 5–10 minutes</p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Depends on video length, subtitle count, and system resources
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-500/[0.04] border border-emerald-500/15">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-emerald-300 font-semibold mb-0.5">Navigate freely</p>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                You can leave this page — we'll send a notification when your video is ready.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-violet-500/[0.04] border border-violet-500/15">
            <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Sliders className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <div>
              <p className="text-xs text-violet-300 font-semibold mb-0.5">What's happening?</p>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                FFmpeg is rendering Burmese subtitle PNGs, mixing audio, and encoding the final MP4.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 text-[11px] text-gray-600">
          <div className="flex items-center gap-2">
            <span className="font-mono text-gray-500">{exportSettings.aspectRatio || project.aspectRatio}</span>
            <span className="text-gray-800">·</span>
            <span>{exportSettings.subtitleEnabled ? `Sub ${exportSettings.subtitleSize}px` : 'No subs'}</span>
            <span className="text-gray-800">·</span>
            <span>VO {exportSettings.audioMix}%</span>
          </div>
          <span className="text-gray-700">Powered by FFmpeg</span>
        </div>
      </div>
    );
  }

  // ═══════════ IDLE — Ready to export ═══════════
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-2">
          Step 06 · Export
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Export your video
        </h2>
        <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
          Everything looks good. Review your settings below and start the render.
        </p>
      </div>

      <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.04]">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
            Export Configuration
          </h3>
        </div>

        <div className="divide-y divide-white/[0.04]">
          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                <Film className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <div>
                <p className="text-sm text-white font-medium">Format</p>
                <p className="text-[11px] text-gray-600">Output aspect ratio</p>
              </div>
            </div>
            <span className="text-sm font-mono font-semibold text-violet-300">
              {exportSettings.aspectRatio || project.aspectRatio}
            </span>
          </div>

          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Type className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-white font-medium">Subtitles</p>
                <p className="text-[11px] text-gray-600">
                  {exportSettings.subtitleEnabled
                    ? `${exportSettings.subtitleFont} · ${exportSettings.subtitleSize}px`
                    : 'Not included'}
                </p>
              </div>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
              exportSettings.subtitleEnabled
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                : 'bg-white/[0.04] text-gray-600 border border-white/[0.06]'
            }`}>
              <span className={`w-1 h-1 rounded-full ${exportSettings.subtitleEnabled ? 'bg-emerald-400' : 'bg-gray-600'}`} />
              {exportSettings.subtitleEnabled ? 'On' : 'Off'}
            </span>
          </div>

          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center">
                <ImageIcon className="w-3.5 h-3.5 text-pink-400" />
              </div>
              <div>
                <p className="text-sm text-white font-medium">Watermark</p>
                <p className="text-[11px] text-gray-600">
                  {exportSettings.logoPath
                    ? `Position: ${(exportSettings.logoPosition || 'bottom-right').replace('-', ' ')}`
                    : 'No logo added'}
                </p>
              </div>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
              exportSettings.logoPath
                ? 'bg-pink-500/10 text-pink-400 border border-pink-500/25'
                : 'bg-white/[0.04] text-gray-600 border border-white/[0.06]'
            }`}>
              <span className={`w-1 h-1 rounded-full ${exportSettings.logoPath ? 'bg-pink-400' : 'bg-gray-600'}`} />
              {exportSettings.logoPath ? 'Added' : 'None'}
            </span>
          </div>

          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                <Volume2 className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-white font-medium">Audio Mix</p>
                <p className="text-[11px] text-gray-600">
                  Original {100 - (exportSettings.audioMix || 70)}% · Voice-over {exportSettings.audioMix || 70}%
                </p>
              </div>
            </div>
            <span className="text-sm font-mono font-semibold text-orange-300">
              {exportSettings.audioMix || 70}%
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-amber-500/[0.04] border border-amber-500/15">
        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <p className="text-xs text-amber-300 font-semibold mb-0.5">
            Export takes approximately 5–10 minutes
          </p>
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Processing time depends on video length and subtitle density. You can navigate away freely — we'll notify you when it's done.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
        <div className="text-[11px] text-gray-500 flex items-center gap-2">
          <Sparkles className="w-3 h-3 text-violet-400" />
          <span>Powered by <span className="text-gray-300 font-medium">FFmpeg</span></span>
        </div>
        <Button
          onClick={handleStartExport}
          disabled={isStarting}
          leftIcon={<Play className="w-4 h-4" />}
          size="md"
        >
          Start Export
        </Button>
      </div>
    </div>
  );
};