import React, { useState, useEffect, useRef } from 'react';
import { SourceVideoPreview } from '../../../components/SourceVideoPreview';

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

export const LogoPositionEditor: React.FC<LogoPositionEditorProps> = ({
  logoPreview, aspectRatio, position, logoX, logoY, size, opacity, projectId, onChange,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [snapMode, setSnapMode] = useState(false);

  const SNAP_POSITIONS: Record<string, { x: number; y: number }> = {
    'top-left':      { x: 0.05, y: 0.05 },
    'top-center':    { x: 0.5,  y: 0.05 },
    'top-right':     { x: 0.95, y: 0.05 },
    'center-left':   { x: 0.05, y: 0.5 },
    'center':        { x: 0.5,  y: 0.5 },
    'center-right':  { x: 0.95, y: 0.5 },
    'bottom-left':   { x: 0.05, y: 0.95 },
    'bottom-center': { x: 0.5,  y: 0.95 },
    'bottom-right':  { x: 0.95, y: 0.95 },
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDragging, dragPos, onChange, snapMode]);

  const handlePresetClick = (presetName: string) => {
    const pos = SNAP_POSITIONS[presetName];
    onChange({ logoPosition: presetName, logoX: pos.x, logoY: pos.y });
  };

  const formatCoord = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div className="space-y-4">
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

            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-30">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/10" />
              ))}
            </div>

            <div className="absolute inset-0 bg-black/15 pointer-events-none" />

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