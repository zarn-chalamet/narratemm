import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { useProjectStore } from '../../../store/projectStore';
import { api } from '../../../services/api';
import type { StepBaseProps } from '../types';

export const Step1Upload: React.FC<StepBaseProps> = ({ project }) => {
  const { loadProjects } = useProjectStore();
  const [videoReady, setVideoReady] = useState(!!project.videoPath);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Refresh store on mount to ensure fresh project data (youtubeUrl, videoPath, etc.)
  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (videoReady) return;

    const check = async () => {
      try {
        const response = await api.get(`/export/source/${project.id}`, {
          responseType: 'blob',
          validateStatus: (s) => s < 500,
        });

        if (response.status === 200 && response.data?.size > 1024) {
          setVideoReady(true);
          if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
          }
        }
      } catch { /* keep polling */ }
    };

    check();
    pollRef.current = setInterval(check, 3000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [project.id, videoReady]);

  const isYoutube = !!project.youtubeUrl;
  const youtubeUrl = project.youtubeUrl;
  const aspectRatio = project.aspectRatio || '9:16';

  // ═══════════ READY VIEW ═══════════
  if (videoReady) {
    return (
      <div className="space-y-5 animate-fade-in">
        {/* Header */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-1.5">
            Step 01 · Source
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Video ready
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-400">
              <span className="w-1 h-1 rounded-full bg-emerald-400" />
              Uploaded
            </span>
          </div>
        </div>

        {/* Inline meta */}
        <div className="flex items-center flex-wrap gap-x-5 gap-y-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Source</span>
            <span className="inline-flex items-center gap-1 text-violet-300 font-medium">
              {isYoutube ? (
                <>
                  <svg className="w-3 h-3 text-red-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                  YouTube
                </>
              ) : (
                <>
                  <Upload className="w-3 h-3" />
                  File Upload
                </>
              )}
            </span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Format</span>
            <span className="text-gray-300 font-mono">{aspectRatio}</span>
          </div>
          {isYoutube && youtubeUrl && (
            <>
              <span className="text-gray-800 hidden sm:inline">·</span>
              <div className="hidden sm:flex items-center gap-1.5 min-w-0">
                <span className="text-gray-600">URL</span>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 font-mono truncate max-w-[240px] hover:text-violet-300 transition-colors"
                  title={youtubeUrl}
                >
                  {youtubeUrl}
                </a>
              </div>
            </>
          )}
        </div>

        <p className="text-[11px] text-gray-600 text-center pt-2">
          Continue to the next step to generate a transcript
        </p>
      </div>
    );
  }

  // ═══════════ PROCESSING VIEW ═══════════
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-2">
          Step 01 · Source
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {isYoutube ? 'Downloading from YouTube…' : 'Processing your file…'}
        </h2>
        <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
          {isYoutube
            ? 'yt-dlp is fetching the video. This usually takes 1–2 minutes.'
            : 'Verifying and preparing your uploaded video.'}
        </p>
      </div>

      <div className="space-y-4 py-4">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-gray-500 font-mono uppercase tracking-widest">
            {isYoutube ? 'Downloading' : 'Processing'}
          </span>
          <span className="text-violet-300 font-mono font-semibold inline-flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            Working…
          </span>
        </div>

        <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-violet-500/40 via-fuchsia-500/60 to-violet-500/40 rounded-full relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-x-4 pt-1 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Source</span>
            <span className="text-violet-300 font-medium">
              {isYoutube ? 'YouTube' : 'File Upload'}
            </span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Format</span>
            <span className="text-gray-300 font-mono">{aspectRatio}</span>
          </div>
        </div>

        <p className="text-[11px] text-gray-600 text-center pt-2">
          {isYoutube
            ? 'Feel free to wait or navigate away — we\'ll keep working'
            : 'Almost ready…'}
        </p>
      </div>
    </div>
  );
};