import {
  Upload,
  FileText,
  Sparkles,
  Mic,
  Scissors,
  Download,
} from 'lucide-react';
import type { Step, FontSizeRec } from './types';

// ─────────────────────────────────────────────────────────────
// WIZARD STEPS
// ─────────────────────────────────────────────────────────────
export const STEPS: Step[] = [
  { id: 1, name: 'Upload',     icon: Upload,    description: 'Video uploaded' },
  { id: 2, name: 'Transcribe', icon: FileText,  description: 'Generate transcript' },
  { id: 3, name: 'Script',     icon: Sparkles,  description: 'AI writes recap' },
  { id: 4, name: 'Voice-over', icon: Mic,       description: 'Generate narration' },
  { id: 5, name: 'Edit',       icon: Scissors,  description: 'Customize video' },
  { id: 6, name: 'Export',     icon: Download,  description: 'Download final' },
];

// ─────────────────────────────────────────────────────────────
// SUBTITLE FONT SIZE RECOMMENDATIONS PER ASPECT RATIO
// ─────────────────────────────────────────────────────────────
export const FONT_SIZE_RECOMMENDATIONS: Record<string, FontSizeRec> = {
  '9:16': { min: 42, max: 80, recommended: 56, reason: 'TikTok/Reels - vertical, mobile-first' },
  '4:5':  { min: 44, max: 84, recommended: 60, reason: 'Instagram feed - balanced readability' },
  '1:1':  { min: 46, max: 88, recommended: 64, reason: 'Square - centered focus' },
  '16:9': { min: 48, max: 96, recommended: 72, reason: 'YouTube/landscape - wider canvas' },
};

// ─────────────────────────────────────────────────────────────
// DEFAULT EXPORT SETTINGS
// ─────────────────────────────────────────────────────────────
export const getDefaultExportSettings = (aspectRatio: string = '9:16') => ({
  aspectRatio,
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
});

// ─────────────────────────────────────────────────────────────
// VIDEO DIMENSIONS PER ASPECT RATIO
// (Used for scaling subtitle previews)
// ─────────────────────────────────────────────────────────────
export const VIDEO_DIMENSIONS: Record<string, { w: number; h: number }> = {
  '9:16': { w: 1080, h: 1920 },
  '4:5':  { w: 1080, h: 1350 },
  '1:1':  { w: 1080, h: 1080 },
  '16:9': { w: 1920, h: 1080 },
};