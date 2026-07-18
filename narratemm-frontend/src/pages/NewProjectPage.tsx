import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, Link as LinkIcon, Film, Check, ArrowRight, X, 
  FileVideo, AlertCircle, Sparkles, ArrowLeft,
  Monitor, Smartphone, Square, Camera, Zap, ChevronUp, ChevronDown
} from 'lucide-react';
import { useProjectStore } from '../store/projectStore';
import { uploadService } from '../services/uploadService';

type UploadMethod = 'file' | 'youtube';

const YoutubeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

// ═══════════════════════════════════════════════════════════════
// Shared Preview Content (used by both mobile & desktop)
// ═══════════════════════════════════════════════════════════════
interface PreviewContentProps {
  aspectRatio: string;
  aspectRatios: any[];
  selectedRatio: any;
  uploadMethod: UploadMethod;
  title: string;
  completedSteps: number;
  dims: { w: number; h: number };
  canProceed: boolean;
  isCreating: boolean;
  onCreate: () => void;
  onCancel: () => void;
  compact?: boolean;
}

const PreviewContent: React.FC<PreviewContentProps> = ({
  aspectRatio, selectedRatio, uploadMethod, title, completedSteps,
  dims, canProceed, isCreating, onCreate, onCancel, compact = false,
}) => (
  <div className="relative">
    {/* Aurora / mesh background (like dashboard hero card) */}
    <div className="absolute inset-0 mesh-bg opacity-60 pointer-events-none" />
    <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

    <div className={`relative ${compact ? 'p-5' : 'p-6'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
            </span>
            <span className="text-[10px] font-semibold text-violet-300 uppercase tracking-wider">Live Preview</span>
          </div>
        </div>
        <div className="p-1.5 rounded-md bg-violet-500/10 border border-violet-500/20">
          <Zap className="w-3.5 h-3.5 text-violet-400" />
        </div>
      </div>

      {/* Aspect ratio visual with aurora glow */}
      <div className={`flex items-center justify-center ${compact ? 'py-6' : 'py-8'} mb-5 bg-gradient-to-br from-black/60 to-[#08080c] rounded-xl border border-white/[0.04] relative overflow-hidden ${compact ? 'min-h-[160px]' : 'min-h-[200px]'}`}>
        {/* Aurora glow behind preview */}
        <div className="absolute inset-0 mesh-bg opacity-70" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-violet-500/20 rounded-full blur-3xl" />
        
        <div 
          className="relative border-2 border-violet-400/60 rounded-lg bg-gradient-to-br from-violet-500/20 via-purple-500/10 to-transparent flex items-center justify-center transition-all duration-500 shadow-2xl shadow-violet-500/30 backdrop-blur-sm"
          style={{ 
            width: compact ? `${dims.w * 0.75}px` : `${dims.w}px`, 
            height: compact ? `${dims.h * 0.75}px` : `${dims.h}px` 
          }}
        >
          <selectedRatio.icon className={`${compact ? 'w-5 h-5' : 'w-7 h-7'} text-violet-300`} />
        </div>
      </div>

      {/* Summary rows */}
      <div className="space-y-3 mb-5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Format</span>
          <div className="flex items-center gap-2">
            <span className="text-white font-medium font-mono">{aspectRatio}</span>
            <span className="w-1 h-1 rounded-full bg-gray-700" />
            <span className="text-gray-400 text-[11px]">{selectedRatio.label}</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Platform</span>
          <span className="text-white font-medium">{selectedRatio.desc}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Source</span>
          <div className="flex items-center gap-1.5">
            {uploadMethod === 'youtube' ? (
              <>
                <YoutubeIcon className="w-3 h-3 text-red-400" />
                <span className="text-white font-medium">YouTube</span>
              </>
            ) : (
              <>
                <Upload className="w-3 h-3 text-violet-400" />
                <span className="text-white font-medium">File Upload</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-start justify-between text-xs gap-3">
          <span className="text-gray-500 flex-shrink-0 pt-0.5">Title</span>
          <span className={`font-medium truncate text-right ${title ? 'text-white' : 'text-gray-600 italic'}`}>
            {title || 'Not set yet'}
          </span>
        </div>
      </div>

      <div className="h-px bg-white/[0.06] my-5" />

      {/* Progress */}
      <div className="mb-5">
        <div className="flex items-center justify-between text-[11px] mb-2">
          <span className="text-gray-500">Setup progress</span>
          <span className="font-mono font-bold text-white">{completedSteps}/3</span>
        </div>
        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-violet-500 transition-all duration-500 relative overflow-hidden"
            style={{ width: `${(completedSteps / 3) * 100}%` }}
          >
            <div className="absolute inset-0 animate-shimmer" />
          </div>
        </div>
        {completedSteps === 3 && (
          <p className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1 font-medium">
            <Check className="w-3 h-3" strokeWidth={3} />
            All set — ready to create!
          </p>
        )}
      </div>

      {/* Create button */}
      <button
        onClick={onCreate}
        disabled={!canProceed || isCreating}
        className={`group relative w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm transition-all overflow-hidden ${
          canProceed && !isCreating
            ? 'bg-white text-black shadow-2xl hover:scale-[1.02]'
            : 'bg-white/[0.04] text-gray-600 cursor-not-allowed border border-white/[0.05]'
        }`}
      >
        {isCreating ? (
          <>
            <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            Creating...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Create Project
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </>
        )}
      </button>

      {!compact && (
        <>
          <button
            onClick={onCancel}
            disabled={isCreating}
            className="w-full mt-2 px-5 py-2.5 text-xs font-medium text-gray-500 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <p className="text-[10px] text-gray-600 text-center mt-4 leading-relaxed">
            By creating a project, you agree to process your content with AI services.
          </p>
        </>
      )}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export const NewProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { createProject } = useProjectStore();

  const [uploadMethod, setUploadMethod] = useState<UploadMethod>('file');
  const [title, setTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const aspectRatios = [
    { value: '9:16', label: 'Vertical', desc: 'TikTok · Reels', icon: Smartphone },
    { value: '16:9', label: 'Horizontal', desc: 'YouTube', icon: Monitor },
    { value: '1:1', label: 'Square', desc: 'IG Feed', icon: Square },
    { value: '4:5', label: 'Portrait', desc: 'IG Post', icon: Camera },
  ];

  const selectedRatio = aspectRatios.find(r => r.value === aspectRatio)!;

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 500 * 1024 * 1024) {
        setError('File size must be less than 500MB');
        return;
      }
      setUploadedFile(file);
      setError('');
      if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  }, [title]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm'] },
    maxFiles: 1,
  });

  const handleCreate = async () => {
    setError('');
    if (!title.trim()) { setError('Please enter a project title'); return; }
    if (uploadMethod === 'file' && !uploadedFile) { setError('Please upload a video file'); return; }
    if (uploadMethod === 'youtube' && !youtubeUrl) { setError('Please enter a YouTube URL'); return; }

    setIsCreating(true);
    try {
      const project = await createProject(title.trim(), aspectRatio);
      if (uploadMethod === 'file' && uploadedFile) {
        await uploadService.uploadFile(project.id, uploadedFile);
      } else {
        await uploadService.uploadYoutube(project.id, youtubeUrl);
      }
      navigate(`/project/${project.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
      setIsCreating(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const canProceed = !!title.trim() && (
    (uploadMethod === 'file' && !!uploadedFile) || 
    (uploadMethod === 'youtube' && !!youtubeUrl.trim())
  );

  const getRatioDimensions = (val: string) => {
    switch (val) {
      case '9:16': return { w: 90, h: 160 };
      case '16:9': return { w: 180, h: 101 };
      case '1:1': return { w: 140, h: 140 };
      case '4:5': return { w: 120, h: 150 };
      default: return { w: 90, h: 160 };
    }
  };
  const dims = getRatioDimensions(aspectRatio);

  const completedSteps = [
    !!title.trim(),
    uploadMethod === 'file' ? !!uploadedFile : !!youtubeUrl.trim(),
    !!aspectRatio,
  ].filter(Boolean).length;

  return (
    <div className="max-w-[1400px] mx-auto pb-32 lg:pb-8">
      {/* Back button */}
      <button
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors mb-4 sm:mb-6 group"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Dashboard
      </button>

      {/* Header */}
      <header className="mb-6 sm:mb-10 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-2 sm:mb-3">
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
            <Sparkles className="w-3 h-3 text-violet-400" />
            <span className="text-[10px] sm:text-[11px] font-semibold text-violet-300 uppercase tracking-wider">New Project</span>
          </div>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
          Create your <span className="text-gradient-mesh">recap</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1.5 sm:mt-2">
          Upload a video or paste a YouTube URL — we'll handle the rest.
        </p>
      </header>

      {/* ═══════════ Two-column layout (stacks on mobile) ═══════════ */}
      <div className="grid lg:grid-cols-[1fr_380px] gap-6 lg:gap-10">
        {/* ─── LEFT: Form ─── */}
        <div className="space-y-6 sm:space-y-8 animate-fade-in-up stagger-1">
          {/* ────── Step 1: Title ────── */}
          <div>
            <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] sm:text-xs font-bold text-violet-300">1</span>
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">Project Title</h2>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g., Drama Title — Episode 15 Recap"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 sm:px-5 py-3 sm:py-4 bg-[#0d0d14] border border-white/[0.08] rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-violet-500/50 focus:bg-[#0f0f18] transition-all"
              />
              {title && (
                <div className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                  <Check className="w-3 h-3 text-emerald-400" strokeWidth={3} />
                </div>
              )}
            </div>
          </div>

          {/* ────── Step 2: Video Source ────── */}
          <div>
            <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] sm:text-xs font-bold text-violet-300">2</span>
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">Video Source</h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3 sm:mb-4">
              <button
                onClick={() => setUploadMethod('file')}
                className={`relative p-3.5 sm:p-5 rounded-xl border text-left transition-all ${
                  uploadMethod === 'file'
                    ? 'border-violet-500/50 bg-gradient-to-br from-violet-500/10 to-transparent'
                    : 'border-white/[0.08] bg-[#0d0d14] hover:border-white/[0.15]'
                }`}
              >
                {uploadMethod === 'file' && (
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/50">
                    <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" strokeWidth={3} />
                  </div>
                )}
                <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center mb-2 sm:mb-3 ${
                  uploadMethod === 'file' ? 'bg-violet-500/20' : 'bg-white/[0.04]'
                }`}>
                  <Upload className={`w-4 h-4 sm:w-5 sm:h-5 ${uploadMethod === 'file' ? 'text-violet-300' : 'text-gray-400'}`} />
                </div>
                <h3 className="font-semibold text-white text-xs sm:text-sm mb-0.5 sm:mb-1">Upload File</h3>
                <p className="text-[10px] sm:text-xs text-gray-500 truncate">MP4, MOV — max 500MB</p>
              </button>

              <button
                onClick={() => setUploadMethod('youtube')}
                className={`relative p-3.5 sm:p-5 rounded-xl border text-left transition-all ${
                  uploadMethod === 'youtube'
                    ? 'border-violet-500/50 bg-gradient-to-br from-violet-500/10 to-transparent'
                    : 'border-white/[0.08] bg-[#0d0d14] hover:border-white/[0.15]'
                }`}
              >
                {uploadMethod === 'youtube' && (
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/50">
                    <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" strokeWidth={3} />
                  </div>
                )}
                <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center mb-2 sm:mb-3 ${
                  uploadMethod === 'youtube' ? 'bg-red-500/20' : 'bg-white/[0.04]'
                }`}>
                  <YoutubeIcon className={`w-4 h-4 sm:w-5 sm:h-5 ${uploadMethod === 'youtube' ? 'text-red-400' : 'text-gray-400'}`} />
                </div>
                <h3 className="font-semibold text-white text-xs sm:text-sm mb-0.5 sm:mb-1">YouTube URL</h3>
                <p className="text-[10px] sm:text-xs text-gray-500 truncate">Any YouTube link</p>
              </button>
            </div>

            {uploadMethod === 'file' ? (
              uploadedFile ? (
                <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-[#0d0d14] rounded-xl border border-emerald-500/20">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                    <FileVideo className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate text-xs sm:text-sm">{uploadedFile.name}</p>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 flex items-center gap-1.5 sm:gap-2">
                      <span>{formatFileSize(uploadedFile.size)}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-700" />
                      <span className="text-emerald-400 font-medium">Ready</span>
                    </p>
                  </div>
                  <button
                    onClick={() => setUploadedFile(null)}
                    className="p-1.5 sm:p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              ) : (
                <div
                  {...getRootProps()}
                  className={`relative border-2 border-dashed rounded-xl p-6 sm:p-10 text-center cursor-pointer transition-all overflow-hidden group ${
                    isDragActive
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-white/[0.1] bg-[#0d0d14] hover:border-violet-500/30 hover:bg-[#0f0f18]'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="absolute inset-0 mesh-bg opacity-30" />
                  <div className="relative flex flex-col items-center">
                    <div className={`p-3 sm:p-3.5 rounded-xl sm:rounded-2xl mb-3 sm:mb-4 transition-all ${
                      isDragActive 
                        ? 'bg-violet-500/20 border border-violet-500/40 scale-110' 
                        : 'bg-white/[0.04] group-hover:bg-violet-500/10 group-hover:scale-105'
                    }`}>
                      <Film className={`w-5 h-5 sm:w-6 sm:h-6 ${isDragActive ? 'text-violet-300' : 'text-gray-500 group-hover:text-violet-400'}`} />
                    </div>
                    <p className="text-white font-semibold text-xs sm:text-sm mb-0.5 sm:mb-1">
                      {isDragActive ? 'Drop it here' : 'Drag & drop your video'}
                    </p>
                    <p className="text-[10px] sm:text-xs text-gray-500 mb-3 sm:mb-4">
                      or <span className="text-violet-400 font-medium">click to browse</span>
                    </p>
                    <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
                      {['MP4', 'MOV', 'AVI', 'MKV', 'WebM'].map(fmt => (
                        <span key={fmt} className="px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-[9px] sm:text-[10px] bg-white/[0.04] font-mono text-gray-500">{fmt}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div>
                <div className="relative">
                  <div className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                    <LinkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="w-full pl-9 sm:pl-11 pr-3 sm:pr-4 py-3 sm:py-4 bg-[#0d0d14] border border-white/[0.08] rounded-xl text-white text-xs sm:text-sm placeholder:text-gray-600 focus:outline-none focus:border-violet-500/50 transition-all"
                  />
                </div>
                <p className="text-[10px] sm:text-xs text-gray-500 mt-2 sm:mt-3 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-violet-400 flex-shrink-0" />
                  <span className="truncate">Captions extracted automatically via Supadata API</span>
                </p>
              </div>
            )}
          </div>

          {/* ────── Step 3: Aspect Ratio ────── */}
          <div>
            <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] sm:text-xs font-bold text-violet-300">3</span>
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">Output Format</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {aspectRatios.map((ratio) => {
                const isSelected = aspectRatio === ratio.value;
                return (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`group relative p-3 sm:p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-violet-500/50 bg-gradient-to-br from-violet-500/10 to-transparent'
                        : 'border-white/[0.08] bg-[#0d0d14] hover:border-white/[0.15]'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/50">
                        <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" strokeWidth={3} />
                      </div>
                    )}
                    <div className="flex items-center justify-center h-10 sm:h-16 mb-2 sm:mb-3">
                      <div
                        className={`border-2 rounded transition-all ${
                          isSelected ? 'border-violet-400 bg-violet-500/10 shadow-lg shadow-violet-500/20' : 'border-gray-700 bg-white/[0.02]'
                        }`}
                        style={{ 
                          width: ratio.value === '9:16' ? '18px' : ratio.value === '16:9' ? '36px' : ratio.value === '1:1' ? '26px' : '22px',
                          height: ratio.value === '9:16' ? '32px' : ratio.value === '16:9' ? '20px' : ratio.value === '1:1' ? '26px' : '28px',
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1 sm:gap-1.5 mb-0.5">
                      <span className={`text-[9px] sm:text-[10px] font-mono font-semibold ${isSelected ? 'text-violet-300' : 'text-gray-500'}`}>
                        {ratio.value}
                      </span>
                    </div>
                    <p className={`font-semibold text-xs sm:text-sm mb-0 sm:mb-0.5 ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                      {ratio.label}
                    </p>
                    <p className="text-[9px] sm:text-[11px] text-gray-500 truncate">{ratio.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              </div>
              <p className="text-xs sm:text-sm text-red-300">{error}</p>
            </div>
          )}
        </div>

        {/* ─── RIGHT: Desktop Preview Panel ─── */}
        <div className="hidden lg:block animate-fade-in-up stagger-2">
          <div className="lg:sticky lg:top-24 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#12121a] to-[#08080c] overflow-hidden shadow-2xl shadow-violet-500/5">
            <PreviewContent
              aspectRatio={aspectRatio}
              aspectRatios={aspectRatios}
              selectedRatio={selectedRatio}
              uploadMethod={uploadMethod}
              title={title}
              completedSteps={completedSteps}
              dims={dims}
              canProceed={canProceed}
              isCreating={isCreating}
              onCreate={handleCreate}
              onCancel={() => navigate('/dashboard')}
            />
          </div>
        </div>
      </div>

      {/* ═══════════ MOBILE: Sticky Bottom Bar with Preview Expander ═══════════ */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe">
        {/* Expandable Preview Card */}
        <div className={`transition-all duration-300 ease-out overflow-hidden ${mobilePreviewOpen ? 'max-h-[70vh]' : 'max-h-0'}`}>
          <div className="mx-3 mb-2 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#12121a] to-[#08080c] overflow-hidden shadow-2xl shadow-violet-500/20 max-h-[65vh] overflow-y-auto">
            <PreviewContent
              aspectRatio={aspectRatio}
              aspectRatios={aspectRatios}
              selectedRatio={selectedRatio}
              uploadMethod={uploadMethod}
              title={title}
              completedSteps={completedSteps}
              dims={dims}
              canProceed={canProceed}
              isCreating={isCreating}
              onCreate={handleCreate}
              onCancel={() => navigate('/dashboard')}
              compact
            />
          </div>
        </div>

        {/* Sticky bottom action bar */}
        <div className="mx-3 mb-3 rounded-2xl border border-white/[0.08] bg-[#0a0a12]/95 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="p-3">
            {/* Progress mini indicator */}
            <div className="flex items-center gap-3 mb-3">
              <button
                onClick={() => setMobilePreviewOpen(!mobilePreviewOpen)}
                className="flex-1 flex items-center gap-2.5 text-left"
              >
                <div className="relative w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                  <selectedRatio.icon className="w-4 h-4 text-violet-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">Preview</span>
                    <span className="text-[10px] font-mono text-gray-500">{completedSteps}/3</span>
                  </div>
                  <p className="text-xs text-white font-medium truncate">
                    {selectedRatio.label} · {aspectRatio}
                  </p>
                </div>
                {mobilePreviewOpen ? (
                  <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                ) : (
                  <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                )}
              </button>
            </div>

            {/* Progress bar */}
            <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden mb-3">
              <div 
                className="h-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-500"
                style={{ width: `${(completedSteps / 3) * 100}%` }}
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/dashboard')}
                disabled={isCreating}
                className="px-4 py-3 text-xs font-medium text-gray-400 hover:text-white transition-colors disabled:opacity-50 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!canProceed || isCreating}
                className={`flex-1 group inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                  canProceed && !isCreating
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-white/[0.04] text-gray-600 cursor-not-allowed border border-white/[0.05]'
                }`}
              >
                {isCreating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Create Project
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};