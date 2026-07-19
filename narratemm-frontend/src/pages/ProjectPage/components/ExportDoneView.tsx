import React, { useState, useRef } from 'react';
import { Loader2, AlertCircle, RefreshCw, Download, ArrowRight } from 'lucide-react';
import { exportService } from '../../../services/exportService';
import { formatDuration, toCssAspectRatio, isVerticalRatio } from '../utils';

interface ExportDoneViewProps {
  exportJob: any;
  exportSettings: any;
  project: any;
  onDownload: () => void;
  onReExport: () => void;
}

export const ExportDoneView: React.FC<ExportDoneViewProps> = ({
  exportJob, exportSettings, project, onDownload, onReExport,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  const aspectRatio = exportSettings?.aspectRatio || project?.aspectRatio || '9:16';
  const cssAspectRatio = toCssAspectRatio(aspectRatio);
  const previewUrl = exportService.getPreviewUrl(exportJob.id);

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
        <div className="lg:col-span-3">
          <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
            <div className="flex items-center justify-center p-4">
              <div
                className="relative bg-black rounded-xl overflow-hidden shadow-2xl w-full"
                style={{
                  aspectRatio: cssAspectRatio,
                  maxHeight: '520px',
                  maxWidth: isVerticalRatio(aspectRatio) ? '320px' : '100%',
                  margin: '0 auto',
                }}
              >
                {!videoLoaded && !videoError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black z-10">
                    <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                    <p className="text-[11px] text-gray-500 mt-2.5 font-medium uppercase tracking-widest">
                      Loading preview
                    </p>
                  </div>
                )}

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

            <div className="px-4 py-2.5 border-t border-white/[0.04]">
              <p className="text-[11px] text-gray-600 text-center">
                Playback preview — download for full quality
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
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
            </div>
          </button>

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

          <p className="text-[11px] text-gray-600 text-center leading-relaxed px-2">
            Your video is saved on the server and can be previewed anytime from the dashboard.
          </p>
        </div>
      </div>
    </div>
  );
};