// ─────────────────────────────────────────────────────────────
// TEXT DETECTION
// ─────────────────────────────────────────────────────────────

/** Detects Burmese/Myanmar Unicode characters in a string */
export const isBurmese = (text: string): boolean =>
  /[\u1000-\u109F\uAA60-\uAA7F]/.test(text || '');

// ─────────────────────────────────────────────────────────────
// TIME FORMATTING
// ─────────────────────────────────────────────────────────────

/** Formats seconds as "M:SS" (e.g. 125 → "2:05") */
export const formatDuration = (sec: number): string => {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

/** Alias for elapsed time (same format) */
export const formatElapsed = formatDuration;

// ─────────────────────────────────────────────────────────────
// FILE SIZE FORMATTING
// ─────────────────────────────────────────────────────────────

/** Formats bytes as "N KB" or "N MB" */
export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ─────────────────────────────────────────────────────────────
// ASPECT RATIO HELPERS
// ─────────────────────────────────────────────────────────────

/** Converts "9:16" to CSS-friendly "9 / 16" */
export const toCssAspectRatio = (ratio: string): string => ratio.replace(':', ' / ');

/** Checks if aspect ratio is vertical/portrait */
export const isVerticalRatio = (ratio: string): boolean =>
  ratio === '9:16' || ratio === '4:5';

// ─────────────────────────────────────────────────────────────
// TEXT COUNTING
// ─────────────────────────────────────────────────────────────

/** Counts words (whitespace-separated) — note: inaccurate for Burmese */
export const countWords = (text: string): number =>
  text?.trim().split(/\s+/).filter(Boolean).length || 0;

/** Counts characters */
export const countChars = (text: string): number => text?.length || 0;