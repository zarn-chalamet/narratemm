import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';

interface CustomAudioPlayerProps {
  src: string;
  voiceName: string;
  voiceEmoji: string;
}

export const CustomAudioPlayer: React.FC<CustomAudioPlayerProps> = ({ src, voiceName, voiceEmoji }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const WAVEFORM_BARS = 64;
  const waveformHeights = React.useMemo(() => {
    return Array.from({ length: WAVEFORM_BARS }).map((_, i) => {
      const seed = i * 0.35;
      const h = (Math.sin(seed) + Math.sin(seed * 2.3) + Math.sin(seed * 5.7)) / 3;
      return 30 + Math.abs(h) * 70;
    });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onLoad = () => { setDuration(audio.duration); setIsLoading(false); };
    const onTimeUpdate = () => { if (!isDragging) setCurrentTime(audio.currentTime); };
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
    if (isPlaying) audio.pause(); else audio.play();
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
    if (v > 0 && isMuted) { audio.muted = false; setIsMuted(false); }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      <div className={`absolute inset-0 bg-gradient-to-r from-violet-500/[0.03] via-fuchsia-500/[0.05] to-violet-500/[0.03] transition-opacity duration-500 ${isPlaying ? 'opacity-100' : 'opacity-0'}`} />
      <audio ref={audioRef} src={src} preload="metadata" />
      <div className="relative p-5">
        <div
          ref={progressRef}
          onMouseDown={(e) => { setIsDragging(true); seek(e.clientX); }}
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

        <div className="flex items-center gap-3">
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

          <button
            onClick={togglePlay}
            disabled={isLoading}
            className="relative w-11 h-11 rounded-full bg-white text-black flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isPlaying && <span className="absolute inset-0 rounded-full bg-white/30 animate-ping" />}
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-black" strokeWidth={0} />
            ) : (
              <Play className="w-4 h-4 fill-black ml-0.5" strokeWidth={0} />
            )}
          </button>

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

          <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums ml-2">
            <span className="text-violet-300 font-semibold">{formatTime(currentTime)}</span>
            <span className="text-gray-700">/</span>
            <span className="text-gray-500">{formatTime(duration)}</span>
          </div>

          <div className="flex-1" />

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <span className="text-xs">{voiceEmoji}</span>
            <span className="text-[11px] font-semibold text-gray-300">{voiceName}</span>
          </div>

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
              type="range" min="0" max="1" step="0.05"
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