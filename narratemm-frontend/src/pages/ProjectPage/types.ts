import type { LucideIcon } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// STEP DEFINITION
// ─────────────────────────────────────────────────────────────
export interface Step {
  id: number;
  name: string;
  icon: LucideIcon;
  description: string;
}

// ─────────────────────────────────────────────────────────────
// EXPORT SETTINGS
// (Mirror of the shape sent to backend export API)
// ─────────────────────────────────────────────────────────────
export interface ExportSettings {
  aspectRatio: string;
  logoPath?: string;
  logoPosition?: string;
  logoX?: number;
  logoY?: number;
  logoSize?: number;
  logoOpacity?: number;
  subtitleEnabled?: boolean;
  subtitleFont?: string;
  subtitleSize?: number;
  audioMix?: number;
  subtitleLanguage?: string;
  subtitleX?: number;
  subtitleY?: number;
  subtitleWidth?: number;
  subtitleFontColor?: string;
  subtitleBgColor?: string;
  subtitleBorderStyle?: string;
  subtitleOutlineColor?: string;
  subtitleOutlineWidth?: number;
}

// ─────────────────────────────────────────────────────────────
// COMMON STEP PROPS
// (Extend per-step as needed)
// ─────────────────────────────────────────────────────────────
export interface StepBaseProps {
  project: any;
  onNext: () => void;
}

export interface ProcessingStepProps extends StepBaseProps {
  isProcessing: boolean;
  setIsProcessing: (v: boolean) => void;
}

// ─────────────────────────────────────────────────────────────
// FONT SIZE RECOMMENDATION
// ─────────────────────────────────────────────────────────────
export interface FontSizeRec {
  min: number;
  max: number;
  recommended: number;
  reason: string;
}