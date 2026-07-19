import React, { useState, useEffect, useRef } from 'react';
import { SourceVideoPreview } from '../../../components/SourceVideoPreview';
import { VIDEO_DIMENSIONS } from '../constants';

interface SubtitleStyleEditorProps {
  aspectRatio: string;
  settings: any;
  previewText: string;
  projectId: string;
  onChange: (updates: Record<string, any>) => void;
}

export const SubtitleStyleEditor: React.FC<SubtitleStyleEditorProps> = ({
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, dragPos, dragWidth, onChange]);

  const getCaptionStyle = (): React.CSSProperties => {
    const dims = VIDEO_DIMENSIONS[aspectRatio] || VIDEO_DIMENSIONS['9:16'];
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

                {isAdjustingWidth && (
                  <>
                    <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-violet-400 rounded-tl pointer-events-none animate-fade-in" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-violet-400 rounded-tr pointer-events-none animate-fade-in" />
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-violet-400 rounded-bl pointer-events-none animate-fade-in" />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-violet-400 rounded-br pointer-events-none animate-fade-in" />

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
            if (widthTimeoutRef.current) clearTimeout(widthTimeoutRef.current);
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

      <div>
        <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2 block">
          Border Style
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { value: 'outline', label: 'Outline', icon: '◉' },
            { value: 'box',     label: 'Box',     icon: '▣' },
            { value: 'shadow',  label: 'Shadow',  icon: '◐' },
            { value: 'none',    label: 'None',    icon: '○' },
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