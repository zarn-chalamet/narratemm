import React, { useState, useEffect} from 'react';
import { RefreshCw, Mic,AlertCircle } from 'lucide-react';
import { voiceService } from '../../../services/voiceService';
import { Button } from '../../../components/ui/Button';
import type { ProcessingStepProps } from '../types';
import { CustomAudioPlayer } from '../components/CustomAudioPlayer';

interface Step4Props extends ProcessingStepProps {
  voiceOver: any;
  setVoiceOver: (v: any) => void;
  editedContent: string;
}

export const Step4VoiceOver: React.FC<Step4Props> = ({
  project, voiceOver, setVoiceOver, editedContent, isProcessing, setIsProcessing,
}) => {
  const [selectedVoice, setSelectedVoice] = useState<'Aoede' | 'Puck' | 'Charon' | 'Kore'>('Aoede');
  const [stylePrompt, setStylePrompt] = useState('Speak in a warm, engaging tone suitable for drama storytelling');
  const [speed, setSpeed] = useState(1.0);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const voices = [
    { name: 'Aoede',  desc: 'Warm, expressive',    emoji: '👩', gender: 'Female' },
    { name: 'Puck',   desc: 'Energetic, youthful', emoji: '👨', gender: 'Male' },
    { name: 'Charon', desc: 'Deep, dramatic',      emoji: '🧔', gender: 'Male' },
    { name: 'Kore',   desc: 'Soft, gentle',        emoji: '👧', gender: 'Female' },
  ] as const;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-1.5">
              Step 04 · Voice
            </p>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Voice-over</h2>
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

        <CustomAudioPlayer
          key={audioUrl}
          src={audioUrl}
          voiceName={voiceOver.voiceName}
          voiceEmoji={voices.find(v => v.name === voiceOver.voiceName)?.emoji || '🎙️'}
        />

        {voiceOver.stylePrompt && (
          <div className="flex items-start gap-2.5 px-4 py-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-600 flex-shrink-0 mt-0.5">
              Style
            </div>
            <p className="text-[13px] text-gray-400 italic leading-relaxed">"{voiceOver.stylePrompt}"</p>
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
        <div className="space-y-4 py-6">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500 font-mono uppercase tracking-widest">Synthesizing</span>
            <span className="text-violet-300 font-mono font-semibold tabular-nums">{Math.round(progress)}%</span>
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
          {/* VOICE */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Voice</label>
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

          {/* DELIVERY STYLE */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Delivery Style</label>
              <span className="text-[10px] text-gray-600 font-mono">{stylePrompt.length} chars</span>
            </div>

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

          {/* SPEED */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Speed</label>
              <span className="text-[10px] text-violet-300 font-mono font-semibold tabular-nums">{speed.toFixed(1)}x</span>
            </div>

            <div className="space-y-2">
              <input
                type="range" min="0.5" max="2.0" step="0.1"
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

          {error && (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-red-500/[0.06] border border-red-500/30 rounded-xl animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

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