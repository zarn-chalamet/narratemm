import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Video, 
  Volume2, 
  Type, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Loader2
} from 'lucide-react';

interface JobStatus {
  jobId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  stage: string;
  message: string;
  outputVideoUrl?: string;
  error?: string;
  startedAt?: string;
}

const BACKEND_BASE = 'http://localhost:8080';
const STORAGE_JOB_KEY = 'narratemm_active_long_job';

export const LongRecapPage: React.FC = () => {
  // Input settings
  const [videoUrl, setVideoUrl] = useState('');
  const [voiceName, setVoiceName] = useState('my-MM-ThihaNeural'); // 'my-MM-ThihaNeural' or 'my-MM-NilarNeural'
  const [fontFamily, setFontFamily] = useState('Padauk');
  const [fontSize, setFontSize] = useState<number>(36);
  const [primaryColor, setPrimaryColor] = useState('#FFFFFF');
  const [outlineColor, setOutlineColor] = useState('#000000');
  const [subtitlePosition, setSubtitlePosition] = useState<'bottom' | 'center' | 'top'>('bottom');
  const [bgStyle, setBgStyle] = useState<'none' | 'box'>('box');

  // Job state
  const [jobId, setJobId] = useState<string | null>(() => localStorage.getItem(STORAGE_JOB_KEY));
  const [activeJob, setActiveJob] = useState<JobStatus | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Poll the job status whenever there is an active jobId (also resumes after page reload)
  useEffect(() => {
    if (!jobId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Returns true when polling should stop
    const poll = async (): Promise<boolean> => {
      try {
        const token = localStorage.getItem('narratemm-token') || '';
        const res = await fetch(`${BACKEND_BASE}/api/long/status/${jobId}`, {
          headers: {
            'Authorization': token ? `Bearer ${token}` : ''
          }
        });

        if (cancelled) return true;

        if (!res.ok) {
          if (res.status === 404) {
            localStorage.removeItem(STORAGE_JOB_KEY);
            setActiveJob(null);
            setJobId(null);
            return true;
          }
          return false;
        }

        const data: JobStatus = await res.json();
        if (cancelled) return true;

        setActiveJob(data);

        return data.status === 'COMPLETED' || data.status === 'FAILED';
      } catch (err) {
        console.error('Error polling long recap job:', err);
        return false;
      }
    };

    const loop = async () => {
      const done = await poll();
      if (!cancelled && !done) {
        timer = setTimeout(loop, 2500);
      }
    };

    timer = setTimeout(loop, 0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [jobId]);

  const handleStartGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;

    setIsStarting(true);
    setErrorMsg(null);

    try {
      const token = localStorage.getItem('narratemm-token') || '';
      const payload = {
        videoUrl: videoUrl.trim(),
        voice: voiceName,
        fontFamily,
        fontSize,
        primaryColor,
        outlineColor,
        position: subtitlePosition,
        hasBackground: bgStyle === 'box'
      };

      const res = await fetch(`${BACKEND_BASE}/api/long/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || 'Failed to start long recap process');
      }

      const data = await res.json();
      const newJobId = data.jobId;

      localStorage.setItem(STORAGE_JOB_KEY, newJobId);
      setActiveJob({
        jobId: newJobId,
        status: 'PROCESSING',
        progress: 5,
        stage: 'INITIALIZING',
        message: 'Initializing Long Video Processing Engine...'
      });
      setJobId(newJobId); // triggers the polling effect
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to start recap pipeline.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_JOB_KEY);
    setJobId(null); // effect cleanup stops polling
    setActiveJob(null);
    setErrorMsg(null);
  };

  const isGenerating = activeJob && (activeJob.status === 'PROCESSING' || activeJob.status === 'PENDING');
  const isCompleted = activeJob && activeJob.status === 'COMPLETED';
  const isFailed = activeJob && activeJob.status === 'FAILED';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-800 pb-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
                <Video className="w-6 h-6" />
              </span>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Long Video Auto-Recap
              </h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Automated 1–2 hour movie & video recaps with AI transcription, Burmese narrative scriptwriting, voiceover, and custom styled subtitles.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" /> 100% Free Engine
          </span>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{errorMsg}</p>
          </div>
        )}

        {/* VIEW 1: SETTINGS FORM (Visible ONLY when not generating) */}
        {!isGenerating && !isCompleted && !isFailed && (
          <form onSubmit={handleStartGeneration} className="space-y-6">
            {/* Video Source Card */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 shadow-xl backdrop-blur-sm">
              <label className="block text-sm font-semibold text-slate-200 flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-indigo-400" />
                Video Source (YouTube / Dailymotion / Direct MP4 URL)
              </label>
              <input
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=... or https://www.dailymotion.com/video/..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-slate-100 placeholder:text-slate-500 transition-all text-sm"
              />
              <p className="text-xs text-slate-400">
                Supports up to 2-hour videos. Handled through local multi-threaded audio extraction and chunked transcription.
              </p>
            </div>

            {/* Customization Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Voice Settings */}
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <Volume2 className="w-4 h-4 text-amber-400" />
                  Burmese AI Voice
                </div>
                <div className="space-y-3">
                  <label 
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                      voiceName === 'my-MM-ThihaNeural'
                        ? 'bg-indigo-600/10 border-indigo-500 text-white' 
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                    onClick={() => setVoiceName('my-MM-ThihaNeural')}
                  >
                    <div>
                      <p className="text-sm font-medium">Thiha (သီဟ) - Male</p>
                      <p className="text-xs text-slate-500">Natural Myanmar storytelling voice</p>
                    </div>
                    <input 
                      type="radio" 
                      name="voice" 
                      checked={voiceName === 'my-MM-ThihaNeural'} 
                      onChange={() => setVoiceName('my-MM-ThihaNeural')}
                      className="text-indigo-600"
                    />
                  </label>

                  <label 
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                      voiceName === 'my-MM-NilarNeural' 
                        ? 'bg-indigo-600/10 border-indigo-500 text-white' 
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                    onClick={() => setVoiceName('my-MM-NilarNeural')}
                  >
                    <div>
                      <p className="text-sm font-medium">Nilar (နီလာ) - Female</p>
                      <p className="text-xs text-slate-500">Clear narrator voice</p>
                    </div>
                    <input 
                      type="radio" 
                      name="voice" 
                      checked={voiceName === 'my-MM-NilarNeural'} 
                      onChange={() => setVoiceName('my-MM-NilarNeural')}
                      className="text-indigo-600"
                    />
                  </label>
                </div>
              </div>

              {/* Subtitle Styling Settings */}
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <Type className="w-4 h-4 text-emerald-400" />
                  Burmese Subtitle Style
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Font Family</label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200 outline-none focus:border-indigo-500"
                    >
                      <option value="Padauk">Padauk (Recommended)</option>
                      <option value="Pyidaungsu">Pyidaungsu</option>
                      <option value="Noto Serif Myanmar">Noto Serif Myanmar</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Font Size ({fontSize}px)</label>
                    <input
                      type="range"
                      min="24"
                      max="54"
                      step="2"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-full accent-indigo-500 mt-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Text Color</label>
                    <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 p-1.5 rounded-lg">
                      <input 
                        type="color" 
                        value={primaryColor} 
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span className="text-xs font-mono">{primaryColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Outline / Stroke</label>
                    <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 p-1.5 rounded-lg">
                      <input 
                        type="color" 
                        value={outlineColor} 
                        onChange={(e) => setOutlineColor(e.target.value)}
                        className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span className="text-xs font-mono">{outlineColor}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Position</label>
                    <select
                      value={subtitlePosition}
                      onChange={(e) => setSubtitlePosition(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200 outline-none focus:border-indigo-500"
                    >
                      <option value="bottom">Bottom (Standard)</option>
                      <option value="center">Center</option>
                      <option value="top">Top</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Background Box</label>
                    <select
                      value={bgStyle}
                      onChange={(e) => setBgStyle(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200 outline-none focus:border-indigo-500"
                    >
                      <option value="box">Semi-transparent Box (High Contrast)</option>
                      <option value="none">Outline Stroke Only</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Launch Action */}
            <button
              type="submit"
              disabled={isStarting || !videoUrl.trim()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isStarting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Initiating Engine...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Start Full Movie Auto-Recap
                </>
              )}
            </button>
          </form>
        )}

        {/* VIEW 2: ACTIVE GENERATING SCREEN (Settings completely hidden) */}
        {isGenerating && (
          <div className="p-8 md:p-12 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-8 backdrop-blur-md">
            
            {/* Top notification pill */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                Background Processing Active
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Job ID: {activeJob?.jobId.substring(0, 8)}...
              </span>
            </div>

            {/* Main Progress Indicator */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 mb-2">
                <Loader2 className="w-10 h-10 animate-spin" />
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                {activeJob?.progress || 0}%
              </h2>
              <p className="text-base text-slate-300 font-medium">
                {activeJob?.message || 'Processing your video...'}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Feel free to close this tab or leave the page. Your progress is saved and will resume when you return.
              </p>
            </div>

            {/* Weighted Animated Progress Bar */}
            <div className="w-full bg-slate-950 rounded-full h-3.5 p-0.5 border border-slate-800 overflow-hidden shadow-inner">
              <div 
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 h-full rounded-full transition-all duration-700 ease-out shadow-lg shadow-indigo-500/50"
                style={{ width: `${Math.max(5, activeJob?.progress || 0)}%` }}
              />
            </div>

            {/* Detailed Stage Timeline */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-4 border-t border-slate-800/80">
              {[
                { name: 'Download', min: 0, max: 15 },
                { name: 'Whisper Transcribe', min: 15, max: 30 },
                { name: 'Burmese Script', min: 30, max: 42 },
                { name: 'Edge-TTS Voice', min: 42, max: 58 },
                { name: 'Burn Subtitles & Sync', min: 58, max: 100 },
              ].map((step, idx) => {
                const currentProg = activeJob?.progress || 0;
                const isPassed = currentProg >= step.max;
                const isCurrent = currentProg >= step.min && currentProg < step.max;

                return (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isPassed 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                        : isCurrent 
                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                        : 'bg-slate-950/40 border-slate-800/50 text-slate-600'
                    }`}
                  >
                    <p className="text-xs font-semibold">{step.name}</p>
                    <p className="text-[10px] mt-0.5 opacity-80">
                      {isPassed ? '✓ Done' : isCurrent ? 'In Progress...' : 'Waiting'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: COMPLETED SCREEN */}
        {isCompleted && (
          <div className="p-8 md:p-10 rounded-3xl bg-slate-900/90 border border-emerald-500/30 shadow-2xl space-y-6 text-center">
            <div className="inline-flex p-4 rounded-2xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-white">Your Long Movie Recap is Ready!</h2>
              <p className="text-sm text-slate-400 mt-1">
                Full Burmese narrative, synchronized voiceover audio, and styled subtitles burned successfully.
              </p>
            </div>

            {activeJob?.outputVideoUrl && (
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-black aspect-video max-w-2xl mx-auto shadow-2xl">
                <video 
                  controls 
                  src={`${BACKEND_BASE}${activeJob.outputVideoUrl}`} 
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              {activeJob?.outputVideoUrl && (
                <a
                  href={`${BACKEND_BASE}${activeJob.outputVideoUrl}`}
                  download="NarrateMM_Long_Recap.mp4"
                  className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Finished Video (.MP4)
                </a>
              )}
              <button
                onClick={handleReset}
                className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Create Another Long Recap
              </button>
            </div>
          </div>
        )}

        {/* VIEW 4: FAILED SCREEN */}
        {isFailed && (
          <div className="p-8 rounded-3xl bg-slate-900/90 border border-rose-500/30 shadow-2xl space-y-6 text-center">
            <div className="inline-flex p-4 rounded-2xl bg-rose-500/10 text-rose-400">
              <AlertCircle className="w-12 h-12" />
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-white">Generation Failed</h2>
              <p className="text-sm text-rose-300 mt-2 max-w-lg mx-auto bg-rose-950/40 p-3 rounded-xl border border-rose-800/40">
                {activeJob?.error || activeJob?.message || 'An error occurred during video processing.'}
              </p>
            </div>

            <button
              onClick={handleReset}
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default LongRecapPage;