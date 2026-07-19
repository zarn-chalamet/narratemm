import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Sparkles,
  Upload, FileText, Mic, Scissors, Download,
  Check, X, ExternalLink, Star,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Logo } from '../components/ui/Logo';

// ═══════════════════════════════════════════════════════════════
// GITHUB ICON
// ═══════════════════════════════════════════════════════════════
const GithubIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

// ═══════════════════════════════════════════════════════════════
// DATA
// ═══════════════════════════════════════════════════════════════
const oldWorkflow = [
  { step: 'Find & download YouTube video',    tool: 'yt-dlp / online converter' },
  { step: 'Upload video to transcription site', tool: 'various websites' },
  { step: 'Copy transcript, paste into Gemini', tool: 'Google AI Studio' },
  { step: 'Ask Gemini for Burmese recap',       tool: 'Google AI Studio' },
  { step: 'Copy script, go to TTS website',     tool: 'Google Cloud TTS' },
  { step: 'Download audio, open video editor',  tool: 'CapCut / Premiere' },
  { step: 'Add subtitles manually',             tool: 'CapCut (broken Burmese)' },
  { step: 'Mix audio, add watermark, export',   tool: 'CapCut / Premiere' },
];

const newWorkflow = [
  { icon: Upload,   step: 'Paste YouTube URL or upload video' },
  { icon: FileText, step: 'AI transcribes automatically' },
  { icon: Sparkles, step: 'AI writes Burmese recap script' },
  { icon: Mic,      step: 'AI generates natural voice-over' },
  { icon: Scissors, step: 'Customize subtitles & watermark' },
  { icon: Download, step: 'Export & download' },
];

const features = [
  {
    icon: '🎥',
    title: 'Any video source',
    desc: 'Upload MP4/MOV files or paste any YouTube URL. We handle the download automatically.',
  },
  {
    icon: '✍️',
    title: 'AI Burmese scripts',
    desc: 'Gemini generates natural recap scripts in 4 styles: dramatic, casual, spoiler-free, or hype.',
  },
  {
    icon: '🎙️',
    title: 'Instant voice-over',
    desc: 'Local Edge TTS engine generates voice in seconds — no cloud delays, no API costs.',
  },
  {
    icon: '📝',
    title: 'Perfect Burmese subs',
    desc: 'Custom rendering engine displays Myanmar Unicode correctly. No broken characters, ever.',
  },
  {
    icon: '🎨',
    title: 'Visual editor',
    desc: 'Drag-and-drop logo, custom fonts, colors, audio mixing — all in a live preview.',
  },
  {
    icon: '📐',
    title: 'Multi-format export',
    desc: 'Export in 9:16 (TikTok), 4:5 (Instagram), 1:1 (Square), or 16:9 (YouTube).',
  },
];

const stats = [
  { value: '5 min', label: 'Average recap time' },
  { value: '8→1',   label: 'Manual steps eliminated' },
  { value: '4',     label: 'Voice styles' },
  { value: '100%',  label: 'Free to use' },
];

const faqs = [
  {
    q: 'Is NarrateMM really free?',
    a: 'Yes, completely free. It runs on the Gemini free tier and a local TTS engine. No credit card, no hidden costs.',
  },
  {
    q: 'Do I need to install anything?',
    a: 'No — just sign up and use it in your browser. Everything runs on our servers.',
  },
  {
    q: 'Does it really support Burmese properly?',
    a: 'Yes. We built a custom subtitle rendering engine specifically because standard tools break Myanmar Unicode. Your text will render perfectly.',
  },
  {
    q: 'Can I use my own YouTube videos?',
    a: 'Absolutely. Paste any YouTube URL and NarrateMM will download and process it automatically.',
  },
  {
    q: 'How long does export take?',
    a: 'Usually 5-10 minutes depending on video length. You can navigate away — we\'ll notify you when it\'s done.',
  },
  {
    q: 'What platforms can I export for?',
    a: 'TikTok/Reels (9:16), Instagram Feed (4:5), Square (1:1), and YouTube/landscape (16:9).',
  },
];

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const handleCTA = () => {
    navigate(isAuthenticated ? '/dashboard' : '/register');
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-violet-500/[0.08] rounded-full blur-[160px] pointer-events-none" />
      <div className="fixed top-[40vh] right-0 w-[500px] h-[500px] bg-fuchsia-500/[0.06] rounded-full blur-[140px] pointer-events-none" />

      {/* ═══════════ TOP NAV ═══════════ */}
      <nav className="relative z-50 border-b border-white/[0.04] bg-[#050507]/60 backdrop-blur-xl sticky top-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-5 sm:px-8 h-16">
          <Logo size="sm" linkTo="/" />

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/about"
              className="hidden sm:inline text-xs text-gray-500 hover:text-white transition-colors font-medium"
            >
              About
            </Link>
            <a
              href="https://github.com/zarn-chalamet/narratemm"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors font-medium"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              GitHub
            </a>
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-violet-500 hover:bg-violet-400 text-white text-xs font-semibold transition-all"
              >
                Open Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs text-gray-500 hover:text-white transition-colors font-medium"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:scale-[1.02] transition-all"
                >
                  Get started
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ═══════════ HERO ═══════════ */}
    <section className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16">
    <div className="text-center max-w-3xl mx-auto animate-fade-in-up">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 mb-5">
        <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
        </span>
        <span className="text-[10px] font-bold text-violet-300 uppercase tracking-wider">
            Built for Myanmar creators
        </span>
        </div>

        {/* Headline — inline, not stacked */}
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight mb-5">
        Turn any video into a{' '}
        <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
            Burmese recap
        </span>{' '}
        <span className="italic font-light text-violet-200/90">in one click.</span>
        </h1>

        <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto leading-relaxed mb-7">
        NarrateMM replaces 8 manual steps with 1 automated workflow.
        AI transcription, Burmese scripts, natural voice-over, and perfect Myanmar subtitles.
        </p>

        {/* CTAs */}
        <div className="flex items-center justify-center gap-3 flex-wrap mb-6">
        <button
            onClick={handleCTA}
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-semibold text-sm shadow-2xl shadow-violet-500/20 hover:scale-[1.02] transition-all"
        >
            {isAuthenticated ? 'Open Dashboard' : 'Get started free'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
        <a
            href="https://github.com/zarn-chalamet/narratemm"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/[0.08] hover:border-white/[0.15] text-white text-sm font-semibold transition-all"
        >
            <Star className="w-4 h-4" />
            Star on GitHub
        </a>
        </div>

        {/* Micro-proof */}
        <div className="flex items-center justify-center gap-4 text-[11px] text-gray-600 flex-wrap">
        <div className="flex items-center gap-1.5">
            <Check className="w-3 h-3 text-emerald-400" />
            <span>Free forever</span>
        </div>
        <span className="text-gray-800">·</span>
        <div className="flex items-center gap-1.5">
            <Check className="w-3 h-3 text-emerald-400" />
            <span>No credit card</span>
        </div>
        <span className="text-gray-800">·</span>
        <div className="flex items-center gap-1.5">
            <Check className="w-3 h-3 text-emerald-400" />
            <span>Open source</span>
        </div>
        </div>
    </div>

    {/* Hero image — tighter margin */}
    <div className="mt-10 sm:mt-12 relative animate-fade-in-up stagger-2">
        <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/20 via-fuchsia-500/20 to-violet-500/20 rounded-3xl blur-2xl opacity-60" />
        <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl bg-[#0d0d14]">
        <img
            src="/landing/hero-editor.png"
            alt="NarrateMM subtitle editor showing Burmese text on a video"
            className="w-full h-auto"
            onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.parentElement!.style.aspectRatio = '16/9';
            e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #1e0a3c 0%, #3b0d5c 50%, #0a0518 100%)';
            }}
        />
        </div>
    </div>
    </section>

      {/* ═══════════ STATS BAR ═══════════ */}
      <section className="relative max-w-6xl mx-auto px-5 sm:px-8 py-8 mb-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="text-center px-4 py-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]"
            >
              <div className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent mb-1">
                {stat.value}
              </div>
              <div className="text-[11px] text-gray-500 uppercase tracking-widest">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ PROBLEM / SOLUTION ═══════════ */}
      <section className="relative max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            The Problem
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-4">
            Creating a Burmese recap
            <br />
            <span className="text-gray-500">used to take 2+ hours</span>
          </h2>
          <p className="text-sm text-gray-500 max-w-xl mx-auto">
            Between finding tools, copying text, and fighting broken subtitles,
            one recap could eat your entire afternoon.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Before */}
          <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-6">
            <div className="flex items-center gap-2 mb-5">
              <X className="w-4 h-4 text-red-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-400/80">
                Before NarrateMM
              </span>
            </div>
            <p className="text-sm text-white font-semibold mb-4">
              The old way — 8 disconnected tools
            </p>
            <div className="space-y-2">
              {oldWorkflow.map((item, i) => (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-white/[0.03] last:border-0">
                  <span className="text-[10px] font-mono text-gray-700 mt-0.5 flex-shrink-0 w-4">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-gray-400">{item.step}</p>
                    <p className="text-[10px] text-gray-700 mt-0.5">{item.tool}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-red-400/70 text-center mt-4 font-medium">
              ~2 hours per video · Broken Burmese subs · Manual sync
            </p>
          </div>

          {/* After */}
          <div className="rounded-2xl bg-gradient-to-br from-violet-500/[0.06] to-white/[0.02] border border-violet-500/25 p-6 relative overflow-hidden">
            <div className="absolute inset-0 mesh-bg opacity-30 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-5">
                <Check className="w-4 h-4 text-emerald-400" strokeWidth={3} />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-400">
                  With NarrateMM
                </span>
              </div>
              <p className="text-sm text-white font-semibold mb-4">
                One tool — 6 automated steps
              </p>
              <div className="space-y-2">
                {newWorkflow.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-white/[0.03] last:border-0">
                    <div className="w-7 h-7 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-3.5 h-3.5 text-violet-400" />
                    </div>
                    <p className="text-[13px] text-gray-300 font-medium">{item.step}</p>
                    <span className="ml-auto text-[10px] text-emerald-400 font-mono font-semibold">
                      Auto
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-emerald-400/80 text-center mt-4 font-medium">
                ~5 minutes per video · Perfect Burmese · Zero manual work
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURES GRID ═══════════ */}
      <section className="relative max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Everything you need
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-4">
            Built for real workflows
          </h2>
          <p className="text-sm text-gray-500 max-w-xl mx-auto">
            Every feature designed with Myanmar content creators in mind.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-violet-500/30 transition-all duration-300 hover:bg-white/[0.03]"
            >
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="text-sm font-bold text-white mb-1.5">{f.title}</h3>
              <p className="text-[12px] text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ VISUAL SHOWCASE ═══════════ */}
      <section className="relative max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            See it in action
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-4">
            A tool that respects
            <br />
            <span className="italic font-light text-violet-200/90">your craft</span>
          </h2>
        </div>

        {/* Feature showcase — alternating layout */}
        <div className="space-y-16">
          {/* Feature 1: Script generation */}
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.15em] text-violet-400 mb-2">
                01 · Script
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
                AI writes your Burmese script
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Choose from 4 script styles — Dramatic, Casual, Spoiler-free, or Hype.
                Gemini AI generates natural Myanmar prose in seconds, ready to edit.
              </p>
              <ul className="space-y-2">
                {['Native Burmese output', 'Bilingual mode', '4 tone styles', 'Auto-saves your edits'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[13px] text-gray-400">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" strokeWidth={3} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-2 bg-violet-500/20 rounded-2xl blur-xl opacity-40" />
              <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl bg-[#0d0d14]">
                <img
                  src="/landing/hero-script.png"
                  alt="Script generation step"
                  className="w-full h-auto"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.style.aspectRatio = '16/10';
                    e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #1a1a24 0%, #0d0d14 100%)';
                  }}
                />
              </div>
            </div>
          </div>

          {/* Feature 2: Visual editor */}
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="lg:order-2">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.15em] text-violet-400 mb-2">
                02 · Editor
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
                Perfect Burmese subtitles
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Drag-and-drop positioning. Custom fonts. Live color pickers.
                And a custom rendering engine that displays Myanmar Unicode correctly —
                something no other tool does.
              </p>
              <ul className="space-y-2">
                {['4 Myanmar fonts included', 'Live preview', 'Drag to reposition', 'No broken characters'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[13px] text-gray-400">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" strokeWidth={3} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative lg:order-1">
              <div className="absolute -inset-2 bg-fuchsia-500/20 rounded-2xl blur-xl opacity-40" />
              <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl bg-[#0d0d14]">
                <img
                  src="/landing/hero-editor.png"
                  alt="Visual subtitle editor"
                  className="w-full h-auto"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.style.aspectRatio = '16/10';
                    e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #1a1a24 0%, #0d0d14 100%)';
                  }}
                />
              </div>
            </div>
          </div>

          {/* Feature 3: Export */}
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.15em] text-violet-400 mb-2">
                03 · Export
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
                Export anywhere, instantly
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Render in 4 aspect ratios — TikTok, Instagram, Square, or YouTube.
                Background processing means you can navigate away and get notified when ready.
              </p>
              <ul className="space-y-2">
                {['4 platform-ready formats', 'Background export', 'Browser notifications', 'One-click download'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[13px] text-gray-400">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" strokeWidth={3} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-2 bg-emerald-500/20 rounded-2xl blur-xl opacity-30" />
              <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl bg-[#0d0d14]">
                <img
                  src="/landing/hero-export.png"
                  alt="Export view"
                  className="w-full h-auto"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.style.aspectRatio = '16/10';
                    e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #1a1a24 0%, #0d0d14 100%)';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ TECH CRED (for portfolio) ═══════════ */}
      <section className="relative max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-center mb-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Under the hood
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Real engineering,
            <br />
            <span className="text-gray-500">for a real problem</span>
          </h2>
        </div>

        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-6 sm:p-8">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-400/80 mb-2">
                The technical problem
              </p>
              <p className="text-sm text-white font-semibold mb-2">
                FFmpeg breaks Myanmar Unicode
              </p>
              <p className="text-[13px] text-gray-500 leading-relaxed">
                Standard subtitle libraries can't shape Myanmar script correctly.
                Characters appear out of order or as broken squares.
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-400 mb-2">
                The engineering solution
              </p>
              <p className="text-sm text-white font-semibold mb-2">
                Custom Java AWT renderer
              </p>
              <p className="text-[13px] text-gray-500 leading-relaxed">
                Built a subtitle renderer using Java Graphics2D with HarfBuzz text shaping.
                Each subtitle becomes a transparent PNG overlaid via FFmpeg.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/[0.04] flex items-center justify-between flex-wrap gap-3">
            <div className="flex flex-wrap gap-1.5">
              {['Spring Boot', 'React', 'FFmpeg', 'Java AWT', 'Edge TTS', 'Whisper', 'Gemini'].map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] border border-white/[0.06] text-gray-400"
                >
                  {tech}
                </span>
              ))}
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1 text-[11px] text-violet-400 hover:text-violet-300 transition-colors font-medium"
            >
              Read the full story
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ FAQ ═══════════ */}
      <section className="relative max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-center mb-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Frequently asked
          </h2>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden"
            >
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer text-sm text-white font-medium hover:bg-white/[0.02] transition-colors">
                {faq.q}
                <span className="text-violet-400 text-lg leading-none flex-shrink-0 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="px-5 pb-4 pt-1 text-[13px] text-gray-500 leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* ═══════════ FINAL CTA ═══════════ */}
      <section className="relative max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="relative rounded-3xl overflow-hidden border border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-transparent p-8 sm:p-12 text-center">
          <div className="absolute inset-0 mesh-bg opacity-40" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] mb-5">
              <Sparkles className="w-3 h-3 text-violet-300" />
              <span className="text-[10px] font-bold text-violet-200 uppercase tracking-wider">
                Ready to try?
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight mb-4">
              Create your first recap
              <br />
              <span className="italic font-light text-violet-200/90">in 5 minutes.</span>
            </h2>
            <p className="text-sm text-gray-400 mb-8 max-w-lg mx-auto">
              Free forever. No credit card. No downloads. Just paste a video and go.
            </p>

            <button
              onClick={handleCTA}
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-black font-bold text-sm shadow-2xl shadow-violet-500/30 hover:scale-[1.02] transition-all"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Get started free'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <p className="text-[11px] text-gray-600 mt-4">
              Join Myanmar creators shipping recaps faster than ever
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="relative border-t border-white/[0.04] mt-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Logo size="sm" linkTo="/" />
              <span className="text-[11px] text-gray-600 hidden sm:inline">
                · AI recap generation for Myanmar creators
              </span>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-gray-600">
              <Link to="/about" className="hover:text-violet-300 transition-colors">About</Link>
              <span className="text-gray-800">·</span>
              <a
                href="https://github.com/zarn-chalamet/narratemm"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-violet-300 transition-colors inline-flex items-center gap-1"
              >
                GitHub
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <span className="text-gray-800">·</span>
              <span className="font-mono">v1.0</span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/[0.03] flex items-center justify-between flex-wrap gap-3 text-[11px] text-gray-600">
            <span>© {new Date().getFullYear()} NarrateMM · MIT License</span>
            <span>Crafted in Myanmar 🇲🇲</span>
          </div>
        </div>
      </footer>
    </div>
  );
};