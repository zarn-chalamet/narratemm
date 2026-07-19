import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, ArrowRight, Check, Upload, FileText, Mic, Scissors, Download,
  Play, Pause, RefreshCw, Loader2, Sparkles, Volume2, Image as ImageIcon,
  Type, Sliders, Wand2,
  AlertCircle, Film
} from 'lucide-react';
import { useProjectStore } from '../store/projectStore';
import { transcriptService } from '../services/transcriptService';
import { scriptService } from '../services/scriptService';
import { voiceService } from '../services/voiceService';
import { exportService, type ExportSettings } from '../services/exportService';
import { Button } from '../components/ui/Button';
import { SourceVideoPreview } from '../components/SourceVideoPreview';  // ← ADD
import { api } from '../services/api';     
import { useExportStatus, startExportWatcher } from '../components/hooks/useExportWatcher'; 

const steps = [
  { id: 1, name: 'Upload', icon: Upload, description: 'Video uploaded' },
  { id: 2, name: 'Transcribe', icon: FileText, description: 'Generate transcript' },
  { id: 3, name: 'Script', icon: Sparkles, description: 'AI writes recap' },
  { id: 4, name: 'Voice-over', icon: Mic, description: 'Generate narration' },
  { id: 5, name: 'Edit', icon: Scissors, description: 'Customize video' },
  { id: 6, name: 'Export', icon: Download, description: 'Download final' },
];

function isBurmese(text: string): boolean {
  return /[\u1000-\u109F\uAA60-\uAA7F]/.test(text || '');
}

export const ProjectPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjectStore();

  const project = projects.find((p: any) => p.id === id);

  const [currentStep, setCurrentStepState] = useState(1);
  const [transcript, setTranscript] = useState<any>(null);
  const [script, setScript] = useState<any>(null);
  const [editedContent, setEditedContent] = useState('');
  const [voiceOver, setVoiceOver] = useState<any>(null);

  const [exportSettings, setExportSettings] = useState<any>(() => ({
    aspectRatio: project?.aspectRatio || '9:16',
    logoPosition: 'bottom-right',
    logoX: 0.95,
    logoY: 0.95,
    logoSize: 100,
    logoOpacity: 80,
    subtitleEnabled: true,
    subtitleFont: 'Noto Serif Myanmar',
    subtitleSize: 56,
    audioMix: 70,
    subtitleLanguage: 'burmese',
    subtitleX: 0.5,
    subtitleY: 0.85,
    subtitleWidth: 80,
    subtitleFontColor: '#FFFFFF',
    subtitleBgColor: '#CC000000',
    subtitleBorderStyle: 'outline',
    subtitleOutlineColor: '#000000',
    subtitleOutlineWidth: 2,
  }));

  const [exportJob, setExportJob] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!project) navigate('/dashboard');
  }, [project, navigate]);

  if (!project) return null;

  const setCurrentStep = (s: number) => setCurrentStepState(s);
  const nextStep = () => setCurrentStepState((s) => Math.min(s + 1, 6));
  const prevStep = () => setCurrentStepState((s) => Math.max(s - 1, 1));
  const updateExportProgress = (p: number) => setExportJob((job: any) => job ? { ...job, progress: p } : job);

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: return <Step1Upload project={project} onNext={nextStep} />;
      case 2: return (
        <Step2Transcribe 
          project={project} 
          transcript={transcript} 
          setTranscript={setTranscript}
          isProcessing={isProcessing} 
          setIsProcessing={setIsProcessing} 
          onNext={nextStep}
        />
      );
      case 3: return (
        <Step3Script 
          project={project} 
          script={script} 
          setScript={setScript} 
          editedContent={editedContent}
          setEditedContent={setEditedContent}
          isProcessing={isProcessing} 
          setIsProcessing={setIsProcessing} 
          onNext={nextStep}
        />
      );
      case 4: return (
        <Step4VoiceOver 
          project={project} 
          voiceOver={voiceOver} 
          setVoiceOver={setVoiceOver}
          editedContent={editedContent}
          isProcessing={isProcessing} 
          setIsProcessing={setIsProcessing} 
          onNext={nextStep}
        />
      );
      case 5: return (
        <Step5Edit 
          exportSettings={exportSettings} 
          setExportSettings={setExportSettings}
          onNext={nextStep} 
          projectId={project.id} 
          script={script}
        />
      );
      case 6: return (
        <Step6Export 
          project={project} 
          exportSettings={exportSettings}
          exportJob={exportJob} 
          setExportJob={setExportJob}
          updateProgress={updateExportProgress}
        />
      );
      default: return null;
    }
  };

  return (
    <>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-500/[0.08] rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-fuchsia-500/[0.08] rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="relative max-w-[1400px] mx-auto space-y-4 lg:space-y-5 animate-fade-in pb-8">
        {/* ═══════════ HEADER ═══════════ */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={() => navigate('/dashboard')}
              className="group flex-shrink-0 w-9 h-9 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-violet-500/40 text-gray-400 hover:text-violet-300 flex items-center justify-center transition-all"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1">
                <span>Dashboard</span>
                <span className="text-gray-700">/</span>
                <span className="text-violet-400 font-medium">Project</span>
              </div>
              <h1
                className={`
                  font-bold text-white leading-tight truncate
                  ${isBurmese(project.title)
                    ? 'font-burmese text-base sm:text-lg leading-[1.6]'
                    : 'text-lg sm:text-xl lg:text-2xl'
                  }
                `}
                title={project.title}
              >
                {project.title}
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm flex-shrink-0">
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
            </span>
            <span className="text-[10px] font-semibold text-violet-300 uppercase tracking-wider">
              Step {currentStep} / 6
            </span>
          </div>
        </div>

        {/* ═══════════ STEPPER ═══════════ */}
        <div className="relative">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              const isClickable = step.id <= currentStep;

              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => isClickable && setCurrentStep(step.id)}
                    disabled={!isClickable}
                    className={`group flex flex-col items-center gap-2 z-10 ${
                      isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
                    }`}
                  >
                    <div
                      className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                          : isCompleted
                          ? 'bg-emerald-500/[0.12] text-emerald-400 border border-emerald-500/30'
                          : 'bg-white/[0.03] text-gray-600 border border-white/[0.06]'
                      } ${isClickable && !isActive ? 'group-hover:border-violet-500/40 group-hover:text-violet-300' : ''}`}
                    >
                      {isActive && (
                        <span className="absolute inset-0 rounded-xl bg-violet-500/40 blur-md -z-10 animate-pulse" />
                      )}
                      {isCompleted ? (
                        <Check className="w-[18px] h-[18px]" strokeWidth={2.5} />
                      ) : (
                        <step.icon className="w-[18px] h-[18px]" strokeWidth={2} />
                      )}
                    </div>
                    <div className="hidden sm:flex items-center gap-1.5">
                      <span className="text-[10px] text-gray-700 font-mono tabular-nums">
                        0{step.id}
                      </span>
                      <span
                        className={`text-[11px] font-semibold transition-colors ${
                          isActive
                            ? 'text-white'
                            : isCompleted
                            ? 'text-emerald-400'
                            : 'text-gray-600'
                        }`}
                      >
                        {step.name}
                      </span>
                    </div>
                  </button>

                  {index < steps.length - 1 && (
                    <div className="flex-1 h-px mx-1.5 sm:mx-2 relative overflow-hidden -mt-4 sm:-mt-6">
                      <div className="absolute inset-0 bg-white/[0.05]" />
                      <div
                        className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                          currentStep > step.id
                            ? 'bg-gradient-to-r from-emerald-500/60 to-emerald-400/60 w-full'
                            : 'w-0'
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

                {/* ═══════════ CONTENT CARD ═══════════ */}
        <div className="relative">
          <div className="absolute -inset-px bg-gradient-to-br from-violet-500/20 via-transparent to-fuchsia-500/20 rounded-3xl blur-sm opacity-60" />
          <div className="relative bg-gradient-to-br from-[#0d0d14] to-[#0a0a10] border border-white/[0.06] rounded-3xl overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/[0.04] rounded-full blur-3xl pointer-events-none" />
            <div className="relative p-5 sm:p-6 lg:p-8">
              {renderStepContent()}
            </div>
          </div>
        </div>
        
        {/* ═══════════ INLINE ACTION BAR ═══════════ */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <Button
            variant="ghost"
            onClick={prevStep}
            disabled={currentStep === 1}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            size="sm"
          >
            Previous
          </Button>

          <div className="hidden md:flex items-center gap-2 text-[11px] text-gray-500">
            <span className="w-1 h-1 rounded-full bg-violet-400" />
            <span className="text-violet-300 font-semibold uppercase tracking-wider">
              {steps[currentStep - 1].name}
            </span>
            <span className="text-gray-700">·</span>
            <span>{steps[currentStep - 1].description}</span>
            <span className="w-1 h-1 rounded-full bg-violet-400" />
          </div>

          {currentStep < 6 ? (
            <Button
              onClick={nextStep}
              disabled={isProcessing}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              size="sm"
            >
              {currentStep === 5 ? 'Start Export' : 'Next Step'}
            </Button>
          ) : (
            // Invisible spacer to keep "Previous" left-aligned
            <div className="w-[1px]" />
          )}
        </div>
      </div>
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// STEP 1: UPLOAD
// ─────────────────────────────────────────────────────────────────────────
const Step1Upload: React.FC<{ project: any; onNext: () => void }> = ({ project }) => {
  const { loadProjects } = useProjectStore();  // ← ADD
  const [videoReady, setVideoReady] = useState(!!project.videoPath);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  //Refresh store on mount to get latest project data (youtubeUrl, videoPath, etc.)
  useEffect(() => {
    loadProjects();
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
          {isYoutube && (
            <>
              <span className="text-gray-800 hidden sm:inline">·</span>
              <div className="hidden sm:flex items-center gap-1.5 min-w-0">
                <span className="text-gray-600">URL</span>
                <a
                  href={project.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 font-mono truncate max-w-[240px] hover:text-violet-300 transition-colors"
                  title={project.youtubeUrl}
                >
                  {project.youtubeUrl}
                </a>
              </div>
            </>
          )}
        </div>

        {/* Footer hint — matches Step 2/3 pattern */}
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

// ─────────────────────────────────────────────────────────────────────────
// STEP 2: TRANSCRIBE
// ─────────────────────────────────────────────────────────────────────────
const Step2Transcribe: React.FC<any> = ({ project, transcript, setTranscript, isProcessing, setIsProcessing }) => {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadExisting = async () => {
      if (transcript || !project?.id) return;
      try {
        const existing = await transcriptService.get(project.id);
        if (existing) setTranscript(existing);
      } catch (err) {}
    };
    loadExisting();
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
    const wordCount = transcript.rawText?.trim().split(/\s+/).length || 0;
    const charCount = transcript.rawText?.length || 0;
    const duration = transcript.durationSeconds
      ? `${Math.floor(transcript.durationSeconds / 60)}:${String(transcript.durationSeconds % 60).padStart(2, '0')}`
      : null;

    return (
      <div className="space-y-6">
        {/* Header */}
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
                copied
                  ? 'text-emerald-400'
                  : 'text-gray-500 hover:text-white hover:bg-white/[0.04]'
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

        {/* Inline meta — minimal, no boxes */}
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

        {/* Transcript body — clean, minimal */}
        <div className="relative rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
          <div className="max-h-[240px] overflow-y-auto p-5 custom-scrollbar">
            <p className="text-gray-400/80 whitespace-pre-wrap text-[13px] leading-[1.75] selection:bg-violet-500/30 selection:text-white">
              {transcript.rawText}
            </p>
          </div>

          {/* Bottom fade indicator */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#0a0a10] to-transparent" />
        </div>

        {/* Footer hint */}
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

// ─────────────────────────────────────────────────────────────────────────
// STEP 3: SCRIPT
// ─────────────────────────────────────────────────────────────────────────
const Step3Script: React.FC<any> = ({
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
    { value: 'myanmar', label: 'Burmese',   short: 'MM', native: 'မြန်မာ' },
    { value: 'english', label: 'English',   short: 'EN', native: 'English' },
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
  }, [project?.id]);

  useEffect(() => {
    if (script?.content && !editedContent) setEditedContent(script.content);
  }, [script?.id]);

  useEffect(() => {
    if (!script || editedContent === script.content) return;
    const timer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await scriptService.update(project.id, editedContent);
        setScript((prev: any) => ({ ...prev, content: editedContent }));
      } catch {} finally { setIsSaving(false); }
    }, 1500);
    return () => clearTimeout(timer);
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
  const wordCount = editedContent?.trim().split(/\s+/).filter(Boolean).length || 0;
  const charCount = editedContent?.length || 0;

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
      {/* Editorial header — left aligned, no icon box */}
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
        // ═══ Processing ═══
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
          {/* ────── STYLE — full width, minimal grid ────── */}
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

                    {/* Active indicator — bottom accent line */}
                    <div className={`absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-gradient-to-r from-transparent via-violet-400 to-transparent transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ────── LANGUAGE — responsive segmented control ────── */}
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

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

          {/* Footer — inline summary + CTA */}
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

// ─────────────────────────────────────────────────────────────────────────
// STEP 4: VOICE-OVER
// ─────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────
// CUSTOM AUDIO PLAYER — modern, waveform-inspired
// ─────────────────────────────────────────────────────────────────────────
interface CustomAudioPlayerProps {
  src: string;
  voiceName: string;
  voiceEmoji: string;
}

const CustomAudioPlayer: React.FC<CustomAudioPlayerProps> = ({ src, voiceName, voiceEmoji }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Generate fake waveform bars (deterministic, based on position)
  const WAVEFORM_BARS = 64;
  const waveformHeights = React.useMemo(() => {
    return Array.from({ length: WAVEFORM_BARS }).map((_, i) => {
      // Create natural-looking waveform variation
      const seed = i * 0.35;
      const h = (Math.sin(seed) + Math.sin(seed * 2.3) + Math.sin(seed * 5.7)) / 3;
      return 30 + Math.abs(h) * 70; // 30% - 100% height
    });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoad = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };
    const onTimeUpdate = () => {
      if (!isDragging) setCurrentTime(audio.currentTime);
    };
    const onEnded = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener('loadedmetadata', onLoad);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoad);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, [isDragging]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.pause();
    else audio.play();
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolume = (v: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = v;
    setVolume(v);
    if (v > 0 && isMuted) {
      audio.muted = false;
      setIsMuted(false);
    }
  };

  const seek = (clientX: number) => {
    const bar = progressRef.current;
    const audio = audioRef.current;
    if (!bar || !audio || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newTime = ratio * duration;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipBackward = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  };

  const skipForward = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(duration, audio.currentTime + 10);
  };

  // Progress drag handlers
  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: MouseEvent) => seek(e.clientX);
    const handleUp = () => setIsDragging(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging, duration]);

  const formatTime = (sec: number) => {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/[0.06] overflow-hidden">
      {/* Ambient glow behind player when playing */}
      <div
        className={`absolute inset-0 bg-gradient-to-r from-violet-500/[0.03] via-fuchsia-500/[0.05] to-violet-500/[0.03] transition-opacity duration-500 ${
          isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <audio ref={audioRef} src={src} preload="metadata" />

      <div className="relative p-5">
        {/* ═══ Waveform ═══ */}
        <div
          ref={progressRef}
          onMouseDown={(e) => {
            setIsDragging(true);
            seek(e.clientX);
          }}
          className="relative h-16 flex items-center gap-[3px] cursor-pointer group mb-4 select-none"
        >
          {waveformHeights.map((h, i) => {
            const barPercent = (i / WAVEFORM_BARS) * 100;
            const isPlayed = barPercent <= progress;
            const isCurrent = Math.abs(barPercent - progress) < (100 / WAVEFORM_BARS);
            return (
              <div
                key={i}
                className={`flex-1 rounded-full transition-all duration-200 ${
                  isPlayed
                    ? 'bg-gradient-to-t from-violet-500 to-fuchsia-400'
                    : 'bg-white/[0.08] group-hover:bg-white/[0.15]'
                } ${isCurrent && isPlaying ? 'shadow-[0_0_8px_rgba(139,92,246,0.6)]' : ''}`}
                style={{
                  height: `${h}%`,
                  transform: isCurrent && isPlaying ? 'scaleY(1.15)' : 'scaleY(1)',
                }}
              />
            );
          })}

          {/* Playhead line */}
          {duration > 0 && (
            <div
              className="absolute top-0 bottom-0 w-[2px] bg-white/90 pointer-events-none transition-opacity"
              style={{
                left: `${progress}%`,
                boxShadow: '0 0 12px rgba(255,255,255,0.6), 0 0 4px rgba(139,92,246,0.8)',
                opacity: isDragging || isPlaying ? 1 : 0.7,
              }}
            />
          )}
        </div>

        {/* ═══ Controls row ═══ */}
        <div className="flex items-center gap-3">
          {/* Skip backward */}
          <button
            onClick={skipBackward}
            disabled={isLoading}
            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white transition-colors disabled:opacity-30"
            title="Skip back 10s"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
            </svg>
          </button>

          {/* Play / Pause — hero button */}
          <button
            onClick={togglePlay}
            disabled={isLoading}
            className="relative w-11 h-11 rounded-full bg-white text-black flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isPlaying && (
              <span className="absolute inset-0 rounded-full bg-white/30 animate-ping" />
            )}
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-black" strokeWidth={0} />
            ) : (
              <Play className="w-4 h-4 fill-black ml-0.5" strokeWidth={0} />
            )}
          </button>

          {/* Skip forward */}
          <button
            onClick={skipForward}
            disabled={isLoading}
            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white transition-colors disabled:opacity-30"
            title="Skip forward 10s"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z" />
            </svg>
          </button>

          {/* Time display */}
          <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums ml-2">
            <span className="text-violet-300 font-semibold">{formatTime(currentTime)}</span>
            <span className="text-gray-700">/</span>
            <span className="text-gray-500">{formatTime(duration)}</span>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Voice badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <span className="text-xs">{voiceEmoji}</span>
            <span className="text-[11px] font-semibold text-gray-300">{voiceName}</span>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2 group/vol">
            <button
              onClick={toggleMute}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
              ) : volume > 0.5 ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolume(parseFloat(e.target.value))}
              className="w-0 group-hover/vol:w-20 transition-all duration-300 accent-violet-500 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const Step4VoiceOver: React.FC<any> = ({
  project, voiceOver, setVoiceOver, editedContent, isProcessing, setIsProcessing,
}) => {
  const [selectedVoice, setSelectedVoice] = useState<'Aoede' | 'Puck' | 'Charon' | 'Kore'>('Aoede');
  const [stylePrompt, setStylePrompt] = useState('Speak in a warm, engaging tone suitable for drama storytelling');
  const [speed, setSpeed] = useState(1.0);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const voices = [
    { name: 'Aoede',  desc: 'Warm, expressive',   emoji: '👩', gender: 'Female' },
    { name: 'Puck',   desc: 'Energetic, youthful', emoji: '👨', gender: 'Male' },
    { name: 'Charon', desc: 'Deep, dramatic',      emoji: '🧔', gender: 'Male' },
    { name: 'Kore',   desc: 'Soft, gentle',        emoji: '👧', gender: 'Female' },
  ] as const;

  // Preset style prompts for quick selection
  const presetStyles = [
    { label: 'Storytelling', prompt: 'Speak in a warm, engaging tone suitable for drama storytelling' },
    { label: 'Energetic',    prompt: 'Speak with high energy and enthusiasm, like a hype announcer' },
    { label: 'Calm',         prompt: 'Speak in a calm, soothing voice with slow deliberate pacing' },
    { label: 'Dramatic',     prompt: 'Speak with intense dramatic tone, emphasizing emotional moments' },
  ] as const;

  useEffect(() => {
    const loadExisting = async () => {
      if (!project?.id) return;
      try {
        const existing = await voiceService.get(project.id);
        if (existing) setVoiceOver(existing);
      } catch {}
    };
    loadExisting();
  }, [project?.id]);

  const handleGenerate = async () => {
    setIsProcessing(true);
    setError(null);
    setProgress(0);
    const progressInterval = setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.random() * 4 + 2 : p));
    }, 350);
    try {
      const result = await voiceService.generate(project.id, {
        voiceName: selectedVoice,
        stylePrompt: stylePrompt.trim(),
        speed: parseFloat(speed.toFixed(1)),
        scriptContent: editedContent,
      });
      clearInterval(progressInterval);
      setProgress(100);
      setVoiceOver(result);
    } catch (err: any) {
      clearInterval(progressInterval);
      setProgress(0);
      setError(err.response?.data?.message || err.message || 'Failed to generate voice-over');
    } finally { setIsProcessing(false); }
  };

  const audioUrl = voiceOver?.id
    ? voiceService.getAudioUrl(project?.id || '', voiceOver.id)
    : voiceService.getAudioUrl(project?.id || '');

  const activeVoice = voices.find((v) => v.name === selectedVoice)!;

  // ═══════════ VOICE READY VIEW ═══════════
  if (voiceOver?.audioPath) {
    return (
      <div className="space-y-5 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-1.5">
              Step 04 · Voice
            </p>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Voice-over
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-400">
                <span className="w-1 h-1 rounded-full bg-emerald-400" />
                Ready
              </span>
            </div>
          </div>

          <button
            onClick={() => setVoiceOver(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-white hover:bg-white/[0.04] transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate
          </button>
        </div>

        {/* Inline meta */}
        <div className="flex items-center flex-wrap gap-x-5 gap-y-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Voice</span>
            <span className="inline-flex items-center gap-1 text-violet-300 font-medium">
              <span>{voices.find(v => v.name === voiceOver.voiceName)?.emoji}</span>
              {voiceOver.voiceName}
            </span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Speed</span>
            <span className="text-gray-300 font-mono tabular-nums">{voiceOver.speed}x</span>
          </div>
          <span className="text-gray-800">·</span>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-600">Engine</span>
            <span className="text-gray-300 font-mono">Edge TTS</span>
          </div>
        </div>

        {/* Custom audio player */}
        <CustomAudioPlayer 
          key={audioUrl}
          src={audioUrl} 
          voiceName={voiceOver.voiceName}
          voiceEmoji={voices.find(v => v.name === voiceOver.voiceName)?.emoji || '🎙️'}
        />

        {/* Style prompt used — inline muted */}
        {voiceOver.stylePrompt && (
          <div className="flex items-start gap-2.5 px-4 py-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-600 flex-shrink-0 mt-0.5">
              Style
            </div>
            <p className="text-[13px] text-gray-400 italic leading-relaxed">
              "{voiceOver.stylePrompt}"
            </p>
          </div>
        )}

        <p className="text-[11px] text-gray-600 text-center">
          Preview the voice-over above · Continue to customize your video
        </p>
      </div>
    );
  }

  // ═══════════ IDLE / PROCESSING VIEW ═══════════
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Editorial header */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-2">
          Step 04 · Voice-over
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {isProcessing ? 'Generating voice-over…' : 'Generate voice-over'}
        </h2>
        <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
          {isProcessing
            ? 'Edge TTS is synthesizing your script with the selected voice.'
            : 'Choose a voice, describe the delivery, and set the pace.'}
        </p>
      </div>

      {isProcessing ? (
        // ═══ Processing ═══
        <div className="space-y-4 py-6">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500 font-mono uppercase tracking-widest">Synthesizing</span>
            <span className="text-violet-300 font-mono font-semibold tabular-nums">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 via-violet-500 to-pink-500 rounded-full transition-all duration-500 relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 animate-shimmer" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-x-4 pt-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">Voice</span>
              <span className="inline-flex items-center gap-1 text-violet-300 font-medium">
                <span>{activeVoice.emoji}</span>
                {activeVoice.name}
              </span>
            </div>
            <span className="text-gray-800">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">Speed</span>
              <span className="text-gray-300 font-mono">{speed.toFixed(1)}x</span>
            </div>
          </div>

          <p className="text-[11px] text-gray-600 text-center pt-2">
            Usually takes 5–20 seconds via local Edge TTS
          </p>
        </div>
      ) : (
        <>
          {/* ────── VOICE — flat grid, same pattern as Step 3 styles ────── */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Voice
              </label>
              <span className="text-[10px] text-gray-600 font-mono">{voices.length} voices</span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {voices.map((v) => {
                const isActive = selectedVoice === v.name;
                return (
                  <button
                    key={v.name}
                    onClick={() => setSelectedVoice(v.name as any)}
                    disabled={isProcessing}
                    className={`
                      group relative px-3.5 py-3 rounded-xl border text-left transition-all duration-200
                      ${isActive
                        ? 'border-violet-500/50 bg-violet-500/[0.08]'
                        : 'border-white/[0.06] bg-transparent hover:bg-white/[0.02] hover:border-white/[0.12]'
                      }
                      ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`text-lg transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                        {v.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className={`text-[13px] font-semibold leading-tight ${isActive ? 'text-white' : 'text-gray-300'}`}>
                          {v.name}
                        </div>
                        <div className={`text-[10px] mt-0.5 truncate ${isActive ? 'text-violet-300/70' : 'text-gray-600'}`}>
                          {v.desc}
                        </div>
                      </div>
                    </div>

                    <div className={`absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-gradient-to-r from-transparent via-violet-400 to-transparent transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ────── DELIVERY STYLE — presets + input ────── */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Delivery Style
              </label>
              <span className="text-[10px] text-gray-600 font-mono">{stylePrompt.length} chars</span>
            </div>

            {/* Quick presets */}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {presetStyles.map((preset) => {
                const isActive = stylePrompt === preset.prompt;
                return (
                  <button
                    key={preset.label}
                    onClick={() => setStylePrompt(preset.prompt)}
                    disabled={isProcessing}
                    className={`
                      px-2.5 py-1 rounded-md text-[11px] font-medium transition-all
                      ${isActive
                        ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
                        : 'bg-white/[0.02] text-gray-500 border border-white/[0.06] hover:text-gray-300 hover:border-white/[0.12]'
                      }
                      ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Free-form input */}
            <div className="relative rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden transition-all focus-within:border-violet-500/40 focus-within:ring-4 focus-within:ring-violet-500/[0.06]">
              <input
                type="text"
                value={stylePrompt}
                onChange={(e) => setStylePrompt(e.target.value)}
                disabled={isProcessing}
                placeholder="Or describe your own delivery style..."
                className="w-full bg-transparent px-4 py-3 text-[13px] text-gray-300 placeholder-gray-600 focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>

          {/* ────── SPEED — inline slider ────── */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Speed
              </label>
              <span className="text-[10px] text-violet-300 font-mono font-semibold tabular-nums">
                {speed.toFixed(1)}x
              </span>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                disabled={isProcessing}
                className="w-full accent-violet-500 disabled:opacity-50"
              />
              <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                <span>0.5x</span>
                <span className={speed === 1.0 ? 'text-violet-400' : ''}>1.0x</span>
                <span>2.0x</span>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

          {/* Footer — inline summary + CTA */}
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
            <div className="text-[11px] text-gray-500 flex items-center gap-2">
              <Mic className="w-3 h-3 text-violet-400" />
              <span>Powered by <span className="text-gray-300 font-medium">Edge TTS</span></span>
            </div>

            <Button
              onClick={handleGenerate}
              leftIcon={<Mic className="w-4 h-4" />}
              size="md"
            >
              Generate Voice
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// FONT SIZE RECOMMENDATIONS
// ─────────────────────────────────────────────────────────────────────────
const FONT_SIZE_RECOMMENDATIONS: Record<string, {
  min: number; max: number; recommended: number; reason: string;
}> = {
  '9:16': { min: 42, max: 80, recommended: 56, reason: 'TikTok/Reels - vertical, mobile-first' },
  '4:5': { min: 44, max: 84, recommended: 60, reason: 'Instagram feed - balanced readability' },
  '1:1': { min: 46, max: 88, recommended: 64, reason: 'Square - centered focus' },
  '16:9': { min: 48, max: 96, recommended: 72, reason: 'YouTube/landscape - wider canvas' },
};

// ─────────────────────────────────────────────────────────────────────────
// STEP 5: EDIT — Minimal, editorial redesign
// ─────────────────────────────────────────────────────────────────────────
const Step5Edit: React.FC<{
  exportSettings: any;
  setExportSettings: (s: any) => void;
  onNext: () => void;
  projectId: string;
  script: any;
}> = ({ exportSettings, setExportSettings, projectId, script }) => {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [activeSection, setActiveSection] = useState<'logo' | 'subtitle' | 'audio'>('logo');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    const loadExistingSettings = async () => {
      if (!projectId) return;
      try {
        const latestJob = await exportService.getLatest(projectId);
        if (cancelled || !latestJob) return;
        setExportSettings((prev: any) => ({
          ...prev,
          aspectRatio: latestJob.aspectRatio ?? prev.aspectRatio,
          logoPath: latestJob.logoPath ?? prev.logoPath,
          logoPosition: latestJob.logoPosition ?? prev.logoPosition,
          logoX: latestJob.logoX ?? prev.logoX,
          logoY: latestJob.logoY ?? prev.logoY,
          logoSize: latestJob.logoSize ?? prev.logoSize,
          logoOpacity: latestJob.logoOpacity ?? prev.logoOpacity,
          subtitleEnabled: latestJob.subtitleEnabled ?? prev.subtitleEnabled,
          subtitleFont: latestJob.subtitleFont ?? prev.subtitleFont,
          subtitleSize: latestJob.subtitleSize ?? prev.subtitleSize,
          audioMix: latestJob.audioMix ?? prev.audioMix,
          subtitleLanguage: latestJob.subtitleLanguage ?? prev.subtitleLanguage,
          subtitleX: latestJob.subtitleX ?? prev.subtitleX,
          subtitleY: latestJob.subtitleY ?? prev.subtitleY,
          subtitleWidth: latestJob.subtitleWidth ?? prev.subtitleWidth,
          subtitleFontColor: latestJob.subtitleFontColor ?? prev.subtitleFontColor,
          subtitleBgColor: latestJob.subtitleBgColor ?? prev.subtitleBgColor,
          subtitleBorderStyle: latestJob.subtitleBorderStyle ?? prev.subtitleBorderStyle,
          subtitleOutlineColor: latestJob.subtitleOutlineColor ?? prev.subtitleOutlineColor,
          subtitleOutlineWidth: latestJob.subtitleOutlineWidth ?? prev.subtitleOutlineWidth,
        }));
      } catch {}
    };
    loadExistingSettings();
    return () => { cancelled = true; };
  }, [projectId]);

  useEffect(() => {
    if (exportSettings.logoPath && !logoPreview) {
      const token = localStorage.getItem('narratemm-token');
      fetch(`http://localhost:8080/api/upload/logo/${projectId}?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.blob() : null))
        .then((blob) => {
          if (blob) setLogoPreview(URL.createObjectURL(blob));
        })
        .catch(() => {});
    }
  }, [exportSettings.logoPath, projectId]);

  const updateSetting = (key: string, value: any) => {
    setExportSettings((prev: any) => ({ ...prev, [key]: value }));
  };

  const updateMultipleSettings = (updates: Record<string, any>) => {
    setExportSettings((prev: any) => ({ ...prev, ...updates }));
  };

  const getPreviewText = (): string => {
    const fallbacks: Record<string, string> = {
      burmese: 'ဤသည် စာတမ်းထိုး နမူနာ ဖြစ်ပါသည်။',
      original: 'This is a sample subtitle preview.',
    };
    const lang = exportSettings.subtitleLanguage || 'burmese';
    if (script?.content) {
      const cleaned = script.content.replace(/^\s*[\.\*\-#]+\s*/gm, '').replace(/\n+/g, ' ').trim();
      const match = cleaned.match(/^[^။.!?]{10,80}[။.!?]/);
      if (match) return match[0].trim();
      if (cleaned.length > 10) return cleaned.slice(0, 60).trim() + (cleaned.length > 60 ? '…' : '');
    }
    return fallbacks[lang] || fallbacks.burmese;
  };

  const previewText = getPreviewText();
  const currentRatio = exportSettings.aspectRatio || '9:16';
  const fontRec = FONT_SIZE_RECOMMENDATIONS[currentRatio] || FONT_SIZE_RECOMMENDATIONS['9:16'];

  const prevRatioRef = useRef(currentRatio);
  useEffect(() => {
    if (prevRatioRef.current === currentRatio) return;
    prevRatioRef.current = currentRatio;
    const rec = FONT_SIZE_RECOMMENDATIONS[currentRatio];
    if (!rec) return;
    const currentSize = exportSettings.subtitleSize || 24;
    if (currentSize < rec.min || currentSize > rec.max) {
      queueMicrotask(() => updateSetting('subtitleSize', rec.recommended));
    }
  }, [currentRatio]);

  const getSizeQuality = (size: number) => {
    if (size === fontRec.recommended) return { label: 'Recommended', color: 'text-emerald-400' };
    if (size >= fontRec.min && size <= fontRec.max) return { label: 'Good', color: 'text-blue-400' };
    if (size < fontRec.min) return { label: 'Too small', color: 'text-yellow-400' };
    return { label: 'Too large', color: 'text-orange-400' };
  };
  const sizeQuality = getSizeQuality(exportSettings.subtitleSize || 24);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    setIsUploadingLogo(true);
    try {
      const { logoPath } = await exportService.uploadLogo(projectId, file);
      updateSetting('logoPath', logoPath);
    } catch (err) {
      console.error('Logo upload failed:', err);
    } finally { setIsUploadingLogo(false); }
  };

  const sections = [
    { id: 'logo' as const, label: 'Watermark', icon: ImageIcon },
    { id: 'subtitle' as const, label: 'Subtitles', icon: Type },
    { id: 'audio' as const, label: 'Audio', icon: Volume2 },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* ═══ Header ═══ */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-2">
          Step 05 · Customize
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Video settings
        </h2>
        <p className="text-[13px] text-gray-500 mt-1.5 leading-relaxed">
          Customize subtitles, watermark, and audio mix before export.
        </p>
      </div>

      {/* ═══ Section Tabs — segmented control ═══ */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.02] border border-white/[0.06] w-fit">
        {sections.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all
                ${isActive
                  ? 'bg-violet-500/15 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-300'
                }
              `}
            >
              <sec.icon className={`w-3.5 h-3.5 ${isActive ? 'text-violet-400' : ''}`} />
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* ═══ SUBTITLES ═══ */}
      {activeSection === 'subtitle' && (
        <div className="space-y-5 animate-fade-in">
          {/* Enable toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <div>
              <p className="text-sm font-semibold text-white">Enable subtitles</p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Generated from your {exportSettings.subtitleLanguage === 'burmese' ? 'Burmese script' : 'transcript'}
              </p>
            </div>
            <button
              onClick={() => updateSetting('subtitleEnabled', !exportSettings.subtitleEnabled)}
              className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                exportSettings.subtitleEnabled ? 'bg-violet-500' : 'bg-white/[0.08]'
              }`}
            >
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                exportSettings.subtitleEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {exportSettings.subtitleEnabled && (
            <div className="space-y-5">
              {/* Language + Font — side by side */}
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Language */}
                <div>
                  <div className="flex items-baseline justify-between mb-2.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                      Source
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'burmese', label: 'Burmese Script', sub: 'From AI script' },
                      { value: 'original', label: 'Original', sub: 'From transcript' },
                    ].map((opt) => {
                      const isActive = exportSettings.subtitleLanguage === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => updateSetting('subtitleLanguage', opt.value)}
                          className={`
                            px-3 py-2.5 rounded-xl border text-left transition-all
                            ${isActive
                              ? 'border-violet-500/50 bg-violet-500/[0.08]'
                              : 'border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.02]'
                            }
                          `}
                        >
                          <div className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-gray-300'}`}>
                            {opt.label}
                          </div>
                          <div className={`text-[10px] mt-0.5 ${isActive ? 'text-violet-300/70' : 'text-gray-600'}`}>
                            {opt.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font */}
                <div>
                  <div className="flex items-baseline justify-between mb-2.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                      Font
                    </label>
                    <span className="text-[10px] text-gray-600 font-mono truncate max-w-[120px]">
                      {exportSettings.subtitleFont}
                    </span>
                  </div>
                  <select
                    value={exportSettings.subtitleFont}
                    onChange={(e) => updateSetting('subtitleFont', e.target.value)}
                    className="w-full bg-[#0a0a10] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-sm text-white
                      focus:outline-none focus:border-violet-500/40 focus:ring-4 focus:ring-violet-500/[0.06] transition-all
                      [&>option]:bg-[#0d0d14] [&>option]:text-white appearance-none cursor-pointer"
                  >
                    <option value="Noto Serif Myanmar">Noto Serif Myanmar</option>
                    <option value="Padauk">Padauk</option>
                    <option value="Pyidaungsu">Pyidaungsu</option>
                    <option value="Myanmar3">Myanmar3</option>
                    <option value="Arial">Arial (Latin only)</option>
                  </select>
                </div>
              </div>

              {/* Size */}
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                    Size
                  </label>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-semibold ${sizeQuality.color}`}>{sizeQuality.label}</span>
                    <span className="text-[10px] text-violet-300 font-mono font-semibold tabular-nums">
                      {exportSettings.subtitleSize}px
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={fontRec.min - 4}
                  max={fontRec.max + 8}
                  value={exportSettings.subtitleSize}
                  onChange={(e) => updateSetting('subtitleSize', parseInt(e.target.value))}
                  className="w-full accent-violet-500"
                />
                <div className="flex justify-between text-[10px] text-gray-600 mt-1 font-mono">
                  <span>{fontRec.min - 4}px</span>
                  <button
                    onClick={() => updateSetting('subtitleSize', fontRec.recommended)}
                    className={`transition-colors ${
                      exportSettings.subtitleSize === fontRec.recommended
                        ? 'text-emerald-400'
                        : 'text-gray-500 hover:text-violet-300'
                    }`}
                  >
                    ⭐ {fontRec.recommended}px
                  </button>
                  <span>{fontRec.max + 8}px</span>
                </div>
              </div>

              {/* Style Editor — nested */}
              <SubtitleStyleEditor
                aspectRatio={exportSettings.aspectRatio || '9:16'}
                settings={exportSettings}
                previewText={previewText}
                projectId={projectId}
                onChange={updateMultipleSettings}
              />
            </div>
          )}
        </div>
      )}

      {/* ═══ WATERMARK ═══ */}
      {activeSection === 'logo' && (
        <div className="space-y-5 animate-fade-in">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleLogoUpload}
          />

          {/* Upload area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/[0.08] rounded-2xl p-8 text-center
              hover:border-violet-500/30 hover:bg-white/[0.01] cursor-pointer transition-all group relative overflow-hidden"
          >
            <div className="absolute inset-0 mesh-bg opacity-20 pointer-events-none" />
            <div className="relative">
              {isUploadingLogo ? (
                <div className="flex items-center justify-center gap-2 text-violet-300">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Uploading...</span>
                </div>
              ) : logoPreview ? (
                <div className="flex flex-col items-center gap-3">
                  <img src={logoPreview} alt="Logo" className="w-16 h-16 object-contain rounded-xl" />
                  <div>
                    <p className="text-xs text-white font-medium">Logo uploaded</p>
                    <p className="text-[11px] text-violet-300 mt-0.5">Click to replace</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center group-hover:bg-violet-500/10 group-hover:border-violet-500/20 transition-all">
                    <ImageIcon className="w-5 h-5 text-gray-500 group-hover:text-violet-400 transition-colors" />
                  </div>
                  <p className="text-sm text-gray-300 font-medium">Upload watermark</p>
                  <p className="text-[11px] text-gray-600 mt-0.5">PNG with transparency recommended</p>
                </>
              )}
            </div>
          </div>

          {/* Logo position editor */}
          {exportSettings.logoPath && logoPreview && (
            <LogoPositionEditor
              logoPreview={logoPreview}
              aspectRatio={exportSettings.aspectRatio || '9:16'}
              position={exportSettings.logoPosition || 'bottom-right'}
              logoX={exportSettings.logoX}
              logoY={exportSettings.logoY}
              size={exportSettings.logoSize || 100}
              opacity={exportSettings.logoOpacity || 80}
              projectId={projectId}
              onChange={updateMultipleSettings}
            />
          )}

          {/* No logo hint */}
          {!exportSettings.logoPath && (
            <p className="text-[11px] text-gray-600 text-center">
              No watermark added · Your video will export without a logo
            </p>
          )}
        </div>
      )}

      {/* ═══ AUDIO ═══ */}
      {activeSection === 'audio' && (
        <div className="space-y-5 animate-fade-in">
          {/* Audio mix visualizer */}
          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <div className="flex items-baseline justify-between mb-4">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Audio Balance
              </label>
              <span className="text-[10px] text-gray-600 font-mono">
                Original {100 - exportSettings.audioMix}% · Voice {exportSettings.audioMix}%
              </span>
            </div>

            {/* Visual balance bar */}
            <div className="mb-4">
              <div className="h-8 rounded-lg overflow-hidden flex bg-white/[0.03]">
                <div
                  className="bg-gradient-to-r from-blue-500/30 to-blue-400/20 flex items-center justify-center transition-all duration-300"
                  style={{ width: `${100 - exportSettings.audioMix}%` }}
                >
                  {100 - exportSettings.audioMix >= 20 && (
                    <span className="text-[10px] font-mono font-semibold text-blue-300">
                      🎬 {100 - exportSettings.audioMix}%
                    </span>
                  )}
                </div>
                <div
                  className="bg-gradient-to-r from-violet-500/20 to-violet-400/30 flex items-center justify-center transition-all duration-300"
                  style={{ width: `${exportSettings.audioMix}%` }}
                >
                  {exportSettings.audioMix >= 20 && (
                    <span className="text-[10px] font-mono font-semibold text-violet-300">
                      🎙️ {exportSettings.audioMix}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={exportSettings.audioMix}
              onChange={(e) => updateSetting('audioMix', parseInt(e.target.value))}
              className="w-full accent-violet-500"
            />
            <div className="flex justify-between text-[10px] text-gray-600 mt-1.5 font-mono">
              <span>100% Original</span>
              <span>100% Voice-over</span>
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <div className="flex items-baseline justify-between mb-2.5">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Quick Presets
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Voice Only', value: 100, desc: 'Mute original' },
                { label: 'Balanced', value: 70, desc: 'Recommended' },
                { label: 'Background', value: 30, desc: 'Subtle VO' },
              ].map((preset) => {
                const isActive = exportSettings.audioMix === preset.value;
                return (
                  <button
                    key={preset.value}
                    onClick={() => updateSetting('audioMix', preset.value)}
                    className={`
                      px-3 py-2.5 rounded-xl border text-center transition-all
                      ${isActive
                        ? 'border-violet-500/50 bg-violet-500/[0.08]'
                        : 'border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.02]'
                      }
                    `}
                  >
                    <div className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-gray-300'}`}>
                      {preset.label}
                    </div>
                    <div className={`text-[10px] mt-0.5 ${isActive ? 'text-violet-300/70' : 'text-gray-600'}`}>
                      {preset.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══ SUMMARY BAR — always visible ═══ */}
      <div className="flex items-center justify-between pt-3 border-t border-white/[0.04]">
        <div className="flex items-center gap-3 sm:gap-4 text-[11px] text-gray-500 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="font-mono text-gray-300">{exportSettings.aspectRatio}</span>
          </span>
          <span className="text-gray-800">·</span>
          <span className={exportSettings.subtitleEnabled ? 'text-emerald-400' : 'text-gray-600'}>
            {exportSettings.subtitleEnabled ? `Sub ${exportSettings.subtitleSize}px` : 'No subs'}
          </span>
          <span className="text-gray-800">·</span>
          <span className={exportSettings.logoPath ? 'text-emerald-400' : 'text-gray-600'}>
            {exportSettings.logoPath ? 'Logo ✓' : 'No logo'}
          </span>
          <span className="text-gray-800">·</span>
          <span className="font-mono text-gray-300">
            VO {exportSettings.audioMix}%
          </span>
        </div>
        <div className="text-[10px] text-gray-600">
          Ready to export
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// LOGO POSITION EDITOR — refined
// ─────────────────────────────────────────────────────────────────────────
interface LogoPositionEditorProps {
  logoPreview: string;
  aspectRatio: string;
  position: string;
  logoX?: number;
  logoY?: number;
  size: number;
  opacity: number;
  projectId: string;
  onChange: (updates: {
    logoPosition?: string;
    logoX?: number;
    logoY?: number;
    logoSize?: number;
    logoOpacity?: number;
  }) => void;
}

const LogoPositionEditor: React.FC<LogoPositionEditorProps> = ({
  logoPreview, aspectRatio, position, logoX, logoY, size, opacity, projectId, onChange,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [snapMode, setSnapMode] = useState(false);

  const SNAP_POSITIONS: Record<string, { x: number; y: number }> = {
    'top-left': { x: 0.05, y: 0.05 },
    'top-center': { x: 0.5, y: 0.05 },
    'top-right': { x: 0.95, y: 0.05 },
    'center-left': { x: 0.05, y: 0.5 },
    'center': { x: 0.5, y: 0.5 },
    'center-right': { x: 0.95, y: 0.5 },
    'bottom-left': { x: 0.05, y: 0.95 },
    'bottom-center': { x: 0.5, y: 0.95 },
    'bottom-right': { x: 0.95, y: 0.95 },
  };

  const findNearestSnap = (relX: number, relY: number): string => {
    let nearest = 'bottom-right';
    let minDist = Infinity;
    Object.entries(SNAP_POSITIONS).forEach(([name, pos]) => {
      const d = Math.sqrt((pos.x - relX) ** 2 + (pos.y - relY) ** 2);
      if (d < minDist) { minDist = d; nearest = name; }
    });
    return nearest;
  };

  const getCurrentPos = (): { x: number; y: number } => {
    if (isDragging && dragPos) return dragPos;
    if (logoX !== undefined && logoY !== undefined) return { x: logoX, y: logoY };
    return SNAP_POSITIONS[position] || SNAP_POSITIONS['bottom-right'];
  };

  const currentRel = getCurrentPos();
  const cssAspectRatio = aspectRatio.replace(':', ' / ');
  const logoSizePercent = (size / 100) * 18.5;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: MouseEvent) => {
      if (!frameRef.current) return;
      const rect = frameRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      setDragPos({ x, y });
    };
    const handleUp = () => {
      if (dragPos) {
        if (snapMode) {
          const snapped = findNearestSnap(dragPos.x, dragPos.y);
          const snapPos = SNAP_POSITIONS[snapped];
          onChange({ logoPosition: snapped, logoX: snapPos.x, logoY: snapPos.y });
        } else {
          onChange({
            logoPosition: 'custom',
            logoX: parseFloat(dragPos.x.toFixed(4)),
            logoY: parseFloat(dragPos.y.toFixed(4)),
          });
        }
      }
      setIsDragging(false);
      setDragPos(null);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging, dragPos, onChange, snapMode]);

  const handlePresetClick = (presetName: string) => {
    const pos = SNAP_POSITIONS[presetName];
    onChange({ logoPosition: presetName, logoX: pos.x, logoY: pos.y });
  };

  const formatCoord = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div className="space-y-4">
      {/* Snap toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
            Position
          </label>
          <span className="text-[10px] text-violet-300 font-mono font-semibold">
            {position === 'custom'
              ? `${formatCoord(currentRel.x)}, ${formatCoord(currentRel.y)}`
              : position.replace('-', ' ')}
          </span>
        </div>
        <button
          onClick={() => setSnapMode(!snapMode)}
          className={`
            flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-medium transition-all
            ${snapMode
              ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
              : 'bg-white/[0.02] text-gray-500 border border-white/[0.06] hover:text-gray-300'
            }
          `}
        >
          {snapMode ? '🧲 Snap' : '🎯 Free'}
        </button>
      </div>

      {/* Preview frame */}
      <div className="bg-[#060608] border border-white/[0.06] rounded-xl p-3">
        <div className="flex items-center justify-center">
          <div
            ref={frameRef}
            className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg overflow-hidden shadow-2xl"
            style={{
              aspectRatio: cssAspectRatio,
              maxHeight: '360px',
              maxWidth: '100%',
              height: aspectRatio === '16:9' ? 'auto' : '360px',
              width: aspectRatio === '16:9' ? '100%' : 'auto',
            }}
          >
            <SourceVideoPreview projectId={projectId} isYoutube={false} />

            {/* Grid overlay */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-30">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/10" />
              ))}
            </div>

            <div className="absolute inset-0 bg-black/15 pointer-events-none" />

            {/* Snap dots */}
            {snapMode && Object.entries(SNAP_POSITIONS).map(([name, pos]) => (
              <div
                key={name}
                className={`absolute w-2 h-2 rounded-full pointer-events-none transition-all ${
                  position === name && !isDragging ? 'bg-violet-500 scale-125' : 'bg-white/20'
                }`}
                style={{
                  left: `${pos.x * 100}%`,
                  top: `${pos.y * 100}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              />
            ))}

            {/* Drag coordinate tooltip */}
            {isDragging && dragPos && !snapMode && (
              <div
                className="absolute bg-violet-500 text-white text-[10px] px-2 py-0.5 rounded font-mono shadow-lg z-10 pointer-events-none"
                style={{
                  left: `${dragPos.x * 100}%`,
                  top: `${dragPos.y * 100}%`,
                  transform: 'translate(-50%, calc(-100% - 16px))',
                }}
              >
                {formatCoord(dragPos.x)}, {formatCoord(dragPos.y)}
              </div>
            )}

            {/* Draggable logo */}
            <div
              onMouseDown={handleMouseDown}
              className={`absolute select-none ${
                isDragging
                  ? 'cursor-grabbing ring-2 ring-violet-500 ring-offset-1 ring-offset-gray-900 rounded'
                  : 'cursor-grab hover:ring-1 hover:ring-violet-400/50 rounded'
              }`}
              style={{
                left: `${currentRel.x * 100}%`,
                top: `${currentRel.y * 100}%`,
                transform: `translate(-${currentRel.x * 100}%, -${currentRel.y * 100}%)`,
                width: `${logoSizePercent}%`,
                opacity: opacity / 100,
                transition: isDragging ? 'none' : 'left 0.25s ease, top 0.25s ease, transform 0.25s ease',
              }}
            >
              <img src={logoPreview} alt="Logo" className="w-full h-auto pointer-events-none" draggable={false} />
            </div>
          </div>
        </div>

        <p className="text-[10px] text-gray-600 text-center mt-2.5">
          Drag the logo to reposition
        </p>
      </div>

      {/* Size + Opacity — inline */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Size</label>
            <span className="text-[10px] text-violet-300 font-mono font-semibold tabular-nums">{size}%</span>
          </div>
          <input
            type="range" min="30" max="200" value={size}
            onChange={(e) => onChange({ logoSize: parseInt(e.target.value) })}
            className="w-full accent-violet-500"
          />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Opacity</label>
            <span className="text-[10px] text-violet-300 font-mono font-semibold tabular-nums">{opacity}%</span>
          </div>
          <input
            type="range" min="10" max="100" value={opacity}
            onChange={(e) => onChange({ logoOpacity: parseInt(e.target.value) })}
            className="w-full accent-violet-500"
          />
        </div>
      </div>

      {/* Quick positions grid */}
      <div>
        <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2 block">
          Quick positions
        </label>
        <div className="grid grid-cols-3 gap-1 max-w-[180px]">
          {Object.keys(SNAP_POSITIONS).map((pos) => (
            <button
              key={pos}
              onClick={() => handlePresetClick(pos)}
              title={pos.replace(/-/g, ' ')}
              className={`h-7 rounded-md border text-[10px] transition-all ${
                position === pos
                  ? 'border-violet-500/60 bg-violet-500/20 text-violet-300'
                  : 'border-white/[0.06] bg-transparent text-gray-600 hover:border-white/[0.12]'
              }`}
            >
              •
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────
// SUBTITLE STYLE EDITOR — refined
// ─────────────────────────────────────────────────────────────────────────
interface SubtitleStyleEditorProps {
  aspectRatio: string;
  settings: any;
  previewText: string;
  projectId: string;
  onChange: (updates: Record<string, any>) => void;
}

const SubtitleStyleEditor: React.FC<SubtitleStyleEditorProps> = ({
  aspectRatio, settings, previewText, projectId, onChange,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'idle' | 'drag' | 'resize-left' | 'resize-right'>('idle');
  const [isAdjustingWidth, setIsAdjustingWidth] = useState(false);
  const widthTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; width: number; mouseX: number } | null>(null);
  const [frameSize, setFrameSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!frameRef.current) return;
    const measure = () => {
      if (frameRef.current) {
        setFrameSize({ w: frameRef.current.clientWidth, h: frameRef.current.clientHeight });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frameRef.current);
    return () => ro.disconnect();
  }, [aspectRatio]);

  useEffect(() => {
    return () => {
      if (widthTimeoutRef.current) clearTimeout(widthTimeoutRef.current);
    };
  }, []);

  const subX = settings.subtitleX ?? 0.5;
  const subY = settings.subtitleY ?? 0.85;
  const width = settings.subtitleWidth ?? 80;
  const fontColor = settings.subtitleFontColor ?? '#FFFFFF';
  const bgColor = settings.subtitleBgColor ?? '#80000000';
  const borderStyle = settings.subtitleBorderStyle ?? 'outline';
  const outlineColor = settings.subtitleOutlineColor ?? '#000000';
  const outlineWidth = settings.subtitleOutlineWidth ?? 2;

  const currentY = mode === 'drag' && dragPos ? dragPos.y : subY;
  const currentX = mode === 'drag' && dragPos ? dragPos.x : subX;
  const currentWidth = (mode === 'resize-left' || mode === 'resize-right') && dragWidth !== null ? dragWidth : width;
  const cssAspectRatio = aspectRatio.replace(':', ' / ');

  const handleDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMode('drag');
  };

  const handleResizeStart = (side: 'left' | 'right') => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    dragStartRef.current = {
      x: currentX, y: currentY, width: currentWidth,
      mouseX: e.clientX - rect.left,
    };
    setMode(side === 'left' ? 'resize-left' : 'resize-right');
  };

  useEffect(() => {
    if (mode === 'idle') return;
    const handleMove = (e: MouseEvent) => {
      if (!frameRef.current) return;
      const rect = frameRef.current.getBoundingClientRect();
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      if (mode === 'drag') {
        setDragPos({ x: relX, y: relY });
      } else if (mode === 'resize-left' || mode === 'resize-right') {
        if (!dragStartRef.current) return;
        const startMouseRel = dragStartRef.current.mouseX / rect.width;
        const delta = relX - startMouseRel;
        const sign = mode === 'resize-right' ? 1 : -1;
        setDragWidth(Math.round(Math.max(30, Math.min(100, dragStartRef.current.width + sign * delta * 200))));
      }
    };
    const handleUp = () => {
      if (mode === 'drag' && dragPos) {
        onChange({
          subtitleX: parseFloat(dragPos.x.toFixed(4)),
          subtitleY: parseFloat(dragPos.y.toFixed(4)),
        });
      } else if ((mode === 'resize-left' || mode === 'resize-right') && dragWidth !== null) {
        onChange({ subtitleWidth: dragWidth });
      }
      setMode('idle');
      setDragPos(null);
      setDragWidth(null);
      dragStartRef.current = null;
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mode, dragPos, dragWidth, onChange]);

  const getCaptionStyle = (): React.CSSProperties => {
    const videoDims: Record<string, { w: number; h: number }> = {
      '9:16': { w: 1080, h: 1920 },
      '4:5': { w: 1080, h: 1350 },
      '1:1': { w: 1080, h: 1080 },
      '16:9': { w: 1920, h: 1080 },
    };
    const dims = videoDims[aspectRatio] || videoDims['9:16'];
    const scale = Math.min((frameSize.w || 400) / dims.w, (frameSize.h || 400) / dims.h);
    const previewFontSize = Math.max(8, (settings.subtitleSize || 56) * scale);

    const base: React.CSSProperties = {
      fontSize: `${previewFontSize}px`,
      fontFamily: settings.subtitleFont || 'Pyidaungsu',
      color: fontColor,
      padding: '4px 10px',
      borderRadius: '2px',
      lineHeight: 1.3,
      display: 'inline-block',
      maxWidth: '100%',
      wordBreak: 'break-word',
    };

    switch (borderStyle) {
      case 'box': return { ...base, backgroundColor: bgColor };
      case 'shadow': return { ...base, textShadow: '2px 2px 4px rgba(0,0,0,0.85)' };
      case 'none': return base;
      default: {
        const o = Math.max(1, outlineWidth * scale * 4);
        const c = outlineColor;
        return {
          ...base,
          textShadow: `${o}px ${o}px 0 ${c}, -${o}px -${o}px 0 ${c}, ${o}px -${o}px 0 ${c}, -${o}px ${o}px 0 ${c}, ${o}px 0 0 ${c}, -${o}px 0 0 ${c}, 0 ${o}px 0 ${c}, 0 -${o}px 0 ${c}`,
        };
      }
    }
  };

  const isInteracting = mode !== 'idle' || isAdjustingWidth;

  return (
    <div className="space-y-4">
      {/* Position preview */}
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
          Position & Style
        </label>
        <span className="text-[10px] text-violet-300 font-mono font-semibold">
          X:{(currentX * 100).toFixed(0)}% Y:{(currentY * 100).toFixed(0)}% W:{currentWidth}%
        </span>
      </div>

      <div className="bg-[#060608] border border-white/[0.06] rounded-xl p-3">
        <div className="flex items-center justify-center">
          <div
            ref={frameRef}
            className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg overflow-hidden shadow-2xl select-none"
            style={{
              aspectRatio: cssAspectRatio,
              maxHeight: '360px',
              maxWidth: '100%',
              height: aspectRatio === '16:9' ? 'auto' : '360px',
              width: aspectRatio === '16:9' ? '100%' : 'auto',
            }}
          >
            <SourceVideoPreview projectId={projectId} />

            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-30">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/10" />
              ))}
            </div>

            <div className="absolute inset-0 bg-black/15 pointer-events-none" />

            {/* Subtitle element */}
            <div
              className="absolute pointer-events-none"
              style={{
                left: `${currentX * 100}%`,
                top: `${currentY * 100}%`,
                transform: 'translate(-50%, -50%)',
                width: `${currentWidth}%`,
                textAlign: 'center',
                transition: isInteracting ? 'none' : 'left 0.2s, top 0.2s, width 0.2s',
              }}
            >
              <div className="relative group">
                <div
                  className={`absolute inset-0 -m-1 rounded-md transition-all duration-300 ${
                    isInteracting
                      ? 'ring-2 ring-violet-500 bg-violet-500/5'
                      : 'ring-1 ring-violet-400/0 group-hover:ring-violet-400/60'
                  }`}
                />

                {/* Width guides — corner markers when adjusting width */}
                {isAdjustingWidth && (
                  <>
                    {/* Top-left corner */}
                    <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-violet-400 rounded-tl pointer-events-none animate-fade-in" />
                    {/* Top-right corner */}
                    <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-violet-400 rounded-tr pointer-events-none animate-fade-in" />
                    {/* Bottom-left corner */}
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-violet-400 rounded-bl pointer-events-none animate-fade-in" />
                    {/* Bottom-right corner */}
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-violet-400 rounded-br pointer-events-none animate-fade-in" />
                    
                    {/* Width indicator label — floating above */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 pointer-events-none animate-fade-in">
                      <div className="px-2 py-0.5 rounded bg-violet-500 text-white text-[10px] font-mono font-semibold shadow-lg whitespace-nowrap">
                        Width: {currentWidth}%
                      </div>
                    </div>
                  </>
                )}

                <div
                  onMouseDown={handleDragStart}
                  className={`relative pointer-events-auto ${mode === 'drag' ? 'cursor-grabbing' : 'cursor-grab'}`}
                >
                  <span style={getCaptionStyle()}>{previewText}</span>
                </div>

                {/* Resize handles */}
                {['left', 'right'].map((side) => (
                  <div
                    key={side}
                    onMouseDown={handleResizeStart(side as 'left' | 'right')}
                    className={`absolute top-1/2 ${side === 'left' ? '-left-2' : '-right-2'} -translate-y-1/2 w-2.5 h-7 bg-violet-500 rounded-sm cursor-ew-resize pointer-events-auto transition-opacity shadow-lg ${
                      isInteracting || 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <div className="w-full h-full flex items-center justify-center text-white text-[9px]">⋮</div>
                  </div>
                ))}
              </div>
            </div>

            {mode === 'drag' && dragPos && (
              <div
                className="absolute bg-violet-500 text-white text-[10px] px-2 py-0.5 rounded font-mono shadow-lg z-10 pointer-events-none"
                style={{
                  left: `${dragPos.x * 100}%`,
                  top: `${dragPos.y * 100}%`,
                  transform: 'translate(-50%, calc(-100% - 24px))',
                }}
              >
                {(dragPos.x * 100).toFixed(0)}%, {(dragPos.y * 100).toFixed(0)}%
              </div>
            )}
          </div>
        </div>

        <p className="text-[10px] text-gray-600 text-center mt-2.5">
          Drag text to move · Drag handles to resize width
        </p>
      </div>

      {/* Width slider */}
      <div>
        <div className="flex justify-between mb-2">
          <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Width</label>
          <span className={`text-[10px] font-mono font-semibold tabular-nums transition-colors ${
            isAdjustingWidth ? 'text-violet-300' : 'text-violet-300/70'
          }`}>
            {width}%
          </span>
        </div>
        <input
          type="range" min="30" max="100" value={width}
          onChange={(e) => {
            onChange({ subtitleWidth: parseInt(e.target.value) });
            setIsAdjustingWidth(true);
            // Clear any existing timeout
            if (widthTimeoutRef.current) clearTimeout(widthTimeoutRef.current);
            // Hide border 1.2s after user stops adjusting
            widthTimeoutRef.current = setTimeout(() => setIsAdjustingWidth(false), 1200);
          }}
          onMouseDown={() => setIsAdjustingWidth(true)}
          onMouseUp={() => {
            if (widthTimeoutRef.current) clearTimeout(widthTimeoutRef.current);
            widthTimeoutRef.current = setTimeout(() => setIsAdjustingWidth(false), 1200);
          }}
          onTouchStart={() => setIsAdjustingWidth(true)}
          onTouchEnd={() => {
            if (widthTimeoutRef.current) clearTimeout(widthTimeoutRef.current);
            widthTimeoutRef.current = setTimeout(() => setIsAdjustingWidth(false), 1200);
          }}
          className="w-full accent-violet-500"
        />
      </div>

      {/* Colors + Border — compact grid */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2 block">Font Color</label>
          <div className="flex items-center gap-2 bg-[#0a0a10] border border-white/[0.06] rounded-lg p-2">
            <input
              type="color" value={fontColor}
              onChange={(e) => onChange({ subtitleFontColor: e.target.value })}
              className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
            />
            <span className="text-[10px] text-gray-400 font-mono">{fontColor.toUpperCase()}</span>
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2 block">
            {borderStyle === 'box' ? 'Background' : 'Outline'}
          </label>
          <div className="flex items-center gap-2 bg-[#0a0a10] border border-white/[0.06] rounded-lg p-2">
            <input
              type="color"
              value={borderStyle === 'box'
                ? (bgColor.length === 9 ? '#' + bgColor.slice(3, 9) : bgColor.slice(0, 7))
                : outlineColor
              }
              onChange={(e) => {
                if (borderStyle === 'box') {
                  onChange({ subtitleBgColor: '#CC' + e.target.value.replace('#', '') });
                } else {
                  onChange({ subtitleOutlineColor: e.target.value });
                }
              }}
              className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
            />
            <span className="text-[10px] text-gray-400 font-mono">
              {(borderStyle === 'box'
                ? (bgColor.length === 9 ? '#' + bgColor.slice(3, 9) : bgColor.slice(0, 7))
                : outlineColor
              ).toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Border style */}
      <div>
        <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2 block">
          Border Style
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { value: 'outline', label: 'Outline', icon: '◉' },
            { value: 'box', label: 'Box', icon: '▣' },
            { value: 'shadow', label: 'Shadow', icon: '◐' },
            { value: 'none', label: 'None', icon: '○' },
          ].map((opt) => {
            const isActive = borderStyle === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onChange({ subtitleBorderStyle: opt.value })}
                className={`
                  px-2 py-2 rounded-lg border text-center transition-all
                  ${isActive
                    ? 'border-violet-500/50 bg-violet-500/[0.08] text-white'
                    : 'border-white/[0.06] text-gray-500 hover:border-white/[0.12] hover:text-gray-300'
                  }
                `}
              >
                <div className="text-base mb-0.5">{opt.icon}</div>
                <div className="text-[10px] font-medium">{opt.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outline thickness */}
      {borderStyle === 'outline' && (
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Thickness</label>
            <span className="text-[10px] text-violet-300 font-mono font-semibold tabular-nums">{outlineWidth}px</span>
          </div>
          <input
            type="range" min="0" max="5" value={outlineWidth}
            onChange={(e) => onChange({ subtitleOutlineWidth: parseInt(e.target.value) })}
            className="w-full accent-violet-500"
          />
        </div>
      )}
    </div>
  );
};


// ─────────────────────────────────────────────────────────────────────────
// STEP 6: EXPORT — Redesigned
// ─────────────────────────────────────────────────────────────────────────
const Step6Export: React.FC<any> = ({ project, exportSettings, exportJob, setExportJob }) => {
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
      } catch (err) {
        console.log('No previous export found');
      }
    };
    loadExistingJob();
    return () => { cancelled = true; };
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

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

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

        {/* Error detail */}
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

        {/* Recovery */}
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

    // Estimate remaining time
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
        {/* Header */}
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

        {/* Main progress card */}
        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
          {/* Progress visualization */}
          <div className="p-6 space-y-5">
            {/* Circular-ish progress with number */}
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 flex-shrink-0">
                {/* Background ring */}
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
                {/* Center number */}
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

            {/* Linear progress bar */}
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

          {/* Time estimate banner */}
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

        {/* Tips while waiting */}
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

        {/* Meta footer */}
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
      {/* Header */}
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

      {/* Settings summary card */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.04]">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
            Export Configuration
          </h3>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {/* Format */}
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

          {/* Subtitles */}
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

          {/* Watermark */}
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

          {/* Audio mix */}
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

      {/* Time estimate */}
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

      {/* Footer — CTA */}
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

// ─────────────────────────────────────────────────────────────────────────
// EXPORT DONE VIEW
// ─────────────────────────────────────────────────────────────────────────
interface ExportDoneViewProps {
  exportJob: any;
  exportSettings: any;
  project: any;
  onDownload: () => void;
  onReExport: () => void;
}

const ExportDoneView: React.FC<ExportDoneViewProps> = ({
  exportJob, exportSettings, project, onDownload, onReExport,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  const aspectRatio = exportSettings?.aspectRatio || project?.aspectRatio || '9:16';
  const cssAspectRatio = aspectRatio.replace(':', ' / ');
  const previewUrl = exportService.getPreviewUrl(exportJob.id);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-1.5">
            Step 06 · Export
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Your video is ready
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-400">
              <span className="w-1 h-1 rounded-full bg-emerald-400" />
              Complete
            </span>
          </div>
        </div>

        <button
          onClick={onReExport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-white hover:bg-white/[0.04] transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Re-export
        </button>
      </div>

      {/* Inline meta */}
      <div className="flex items-center flex-wrap gap-x-5 gap-y-2 text-[11px]">
        <div className="flex items-center gap-1.5">
          <span className="text-gray-600">Format</span>
          <span className="text-violet-300 font-mono font-semibold">{aspectRatio}</span>
        </div>
        {videoDuration > 0 && (
          <>
            <span className="text-gray-800">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">Duration</span>
              <span className="text-gray-300 font-mono tabular-nums">{formatDuration(videoDuration)}</span>
            </div>
          </>
        )}
        <span className="text-gray-800">·</span>
        <div className="flex items-center gap-1.5">
          <span className="text-gray-600">Subtitles</span>
          <span className={exportSettings?.subtitleEnabled ? 'text-emerald-400 font-medium' : 'text-gray-500'}>
            {exportSettings?.subtitleEnabled ? 'On' : 'Off'}
          </span>
        </div>
        <span className="text-gray-800">·</span>
        <div className="flex items-center gap-1.5">
          <span className="text-gray-600">Voice mix</span>
          <span className="text-gray-300 font-mono tabular-nums">{exportSettings?.audioMix || 70}%</span>
        </div>
      </div>

      {/* Two-column: Video + Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* ─── Video preview ─── */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
            <div className="flex items-center justify-center p-4">
              <div
                className="relative bg-black rounded-xl overflow-hidden shadow-2xl w-full"
                style={{
                  aspectRatio: cssAspectRatio,
                  maxHeight: '520px',
                  maxWidth: aspectRatio === '9:16' || aspectRatio === '4:5' ? '320px' : '100%',
                  margin: '0 auto',
                }}
              >
                {/* Loading overlay */}
                {!videoLoaded && !videoError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black z-10">
                    <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                    <p className="text-[11px] text-gray-500 mt-2.5 font-medium uppercase tracking-widest">
                      Loading preview
                    </p>
                  </div>
                )}

                {/* Error overlay */}
                {videoError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 p-6">
                    <AlertCircle className="w-6 h-6 text-red-400 mb-2" />
                    <p className="text-xs text-red-300 text-center">{videoError}</p>
                    <p className="text-[11px] text-gray-500 mt-1">You can still download the file</p>
                  </div>
                )}

                <video
                  ref={videoRef}
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full h-full bg-black"
                  onLoadedData={() => setVideoLoaded(true)}
                  onLoadedMetadata={(e) => setVideoDuration(e.currentTarget.duration)}
                  onError={() => {
                    setVideoError('Preview unavailable');
                    setVideoLoaded(true);
                  }}
                >
                  Your browser does not support video playback.
                </video>
              </div>
            </div>

            {/* Subtle bottom text */}
            <div className="px-4 py-2.5 border-t border-white/[0.04]">
              <p className="text-[11px] text-gray-600 text-center">
                Playback preview — download for full quality
              </p>
            </div>
          </div>
        </div>

        {/* ─── Right panel ─── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Download CTA */}
          <button
            onClick={onDownload}
            className="group w-full p-5 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/[0.06] hover:border-emerald-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10 text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <Download className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Save Video
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Download MP4 to your device
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </div>
          </button>

          {/* Video details */}
          <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.04]">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 flex items-center gap-2">
                <span className="w-1 h-3 bg-violet-500 rounded-full" />
                Details
              </h3>
            </div>

            <div className="divide-y divide-white/[0.04]">
              {[
                { label: 'Format', value: aspectRatio, color: 'text-violet-300' },
                ...(videoDuration > 0 ? [{ label: 'Duration', value: formatDuration(videoDuration), color: 'text-blue-300' }] : []),
                { label: 'Subtitles', value: exportSettings?.subtitleEnabled ? `${exportSettings.subtitleFont}` : 'Off', color: exportSettings?.subtitleEnabled ? 'text-emerald-400' : 'text-gray-600' },
                { label: 'Watermark', value: exportSettings?.logoPath ? 'Added' : 'None', color: exportSettings?.logoPath ? 'text-pink-400' : 'text-gray-600' },
                { label: 'Voice mix', value: `${exportSettings?.audioMix || 70}%`, color: 'text-orange-300' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-[11px] text-gray-500">{row.label}</span>
                  <span className={`text-xs font-mono font-semibold ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Re-export option */}
          <button
            onClick={onReExport}
            className="group w-full p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-orange-500/30 transition-all text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-4 h-4 text-orange-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-orange-400 font-semibold group-hover:text-orange-300 transition-colors">
                  Change settings & re-export
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">Go back to adjust and render again</p>
              </div>
            </div>
          </button>

          {/* Hint */}
          <p className="text-[11px] text-gray-600 text-center leading-relaxed px-2">
            Your video is saved on the server and can be previewed anytime from the dashboard.
          </p>
        </div>
      </div>
    </div>
  );
};