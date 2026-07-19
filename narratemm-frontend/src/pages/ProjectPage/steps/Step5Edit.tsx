import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Volume2, Image as ImageIcon, Type } from 'lucide-react';
import { exportService } from '../../../services/exportService';
import { LogoPositionEditor } from '../components/LogoPositionEditor';
import { SubtitleStyleEditor } from '../components/SubtitleStyleEditor';
import { FONT_SIZE_RECOMMENDATIONS } from '../constants';

interface Step5EditProps {
  exportSettings: any;
  setExportSettings: (s: any) => void;
  onNext: () => void;
  projectId: string;
  script: any;
}

export const Step5Edit: React.FC<Step5EditProps> = ({
  exportSettings, setExportSettings, projectId, script,
}) => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    { id: 'logo'     as const, label: 'Watermark', icon: ImageIcon },
    { id: 'subtitle' as const, label: 'Subtitles', icon: Type },
    { id: 'audio'    as const, label: 'Audio',     icon: Volume2 },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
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

      {/* Section Tabs */}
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

      {/* SUBTITLES */}
      {activeSection === 'subtitle' && (
        <div className="space-y-5 animate-fade-in">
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
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-baseline justify-between mb-2.5">
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                      Source
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'burmese',  label: 'Burmese Script', sub: 'From AI script' },
                      { value: 'original', label: 'Original',       sub: 'From transcript' },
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

      {/* WATERMARK */}
      {activeSection === 'logo' && (
        <div className="space-y-5 animate-fade-in">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleLogoUpload}
          />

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

          {!exportSettings.logoPath && (
            <p className="text-[11px] text-gray-600 text-center">
              No watermark added · Your video will export without a logo
            </p>
          )}
        </div>
      )}

      {/* AUDIO */}
      {activeSection === 'audio' && (
        <div className="space-y-5 animate-fade-in">
          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <div className="flex items-baseline justify-between mb-4">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Audio Balance
              </label>
              <span className="text-[10px] text-gray-600 font-mono">
                Original {100 - exportSettings.audioMix}% · Voice {exportSettings.audioMix}%
              </span>
            </div>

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
              type="range" min="0" max="100" value={exportSettings.audioMix}
              onChange={(e) => updateSetting('audioMix', parseInt(e.target.value))}
              className="w-full accent-violet-500"
            />
            <div className="flex justify-between text-[10px] text-gray-600 mt-1.5 font-mono">
              <span>100% Original</span>
              <span>100% Voice-over</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2.5">
              <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                Quick Presets
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Voice Only', value: 100, desc: 'Mute original' },
                { label: 'Balanced',   value: 70,  desc: 'Recommended' },
                { label: 'Background', value: 30,  desc: 'Subtle VO' },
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

      {/* Summary bar */}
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