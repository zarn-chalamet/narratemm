import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Mail, ExternalLink, Sparkles, Zap,
  Type, Mic, Film, FileText,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Logo } from '../components/ui/Logo';

// ═══════════════════════════════════════════════════════════════
// TECH STACK DATA
// ═══════════════════════════════════════════════════════════════
const techStack = [
  { category: 'Frontend', items: ['React 18', 'TypeScript', 'Vite', 'Tailwind', 'Zustand'] },
  { category: 'Backend',  items: ['Spring Boot 3', 'Java 17', 'JPA', 'H2', 'JWT'] },
  { category: 'AI / TTS', items: ['Groq Whisper', 'Google Gemini', 'Edge TTS'] },
  { category: 'Media',    items: ['FFmpeg', 'Java AWT', 'yt-dlp', 'Padauk Font'] },
];

// ═══════════════════════════════════════════════════════════════
// FEATURES
// ═══════════════════════════════════════════════════════════════
const features = [
  {
    icon: Film,
    title: 'Multi-source input',
    desc: 'Upload MP4/MOV files or paste any YouTube URL — we handle the rest.',
    color: 'text-violet-400',
  },
  {
    icon: FileText,
    title: 'AI transcription',
    desc: 'Groq Whisper Large v3 converts speech to text with Burmese support.',
    color: 'text-blue-400',
  },
  {
    icon: Sparkles,
    title: 'Smart script generation',
    desc: 'Gemini AI writes recaps in Burmese, English, or bilingual — 4 styles.',
    color: 'text-fuchsia-400',
  },
  {
    icon: Mic,
    title: 'Local voice-over',
    desc: 'Edge TTS runs on-device — zero API delays, unlimited generations.',
    color: 'text-pink-400',
  },
  {
    icon: Type,
    title: 'Perfect Burmese subtitles',
    desc: 'Custom Java AWT renderer solves broken Myanmar Unicode rendering.',
    color: 'text-emerald-400',
  },
  {
    icon: Zap,
    title: 'Background export',
    desc: 'Navigate freely during 5-10 min renders — notified when ready.',
    color: 'text-amber-400',
  },
];

// ═══════════════════════════════════════════════════════════════
// GITHUB ICON
// ═══════════════════════════════════════════════════════════════
const GithubIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

// ═══════════════════════════════════════════════════════════════
// CHALLENGES SOLVED
// ═══════════════════════════════════════════════════════════════
const challenges = [
  {
    problem: 'FFmpeg\'s libass breaks Myanmar script',
    solution: 'Built a custom subtitle renderer using Java AWT Graphics2D with HarfBuzz text shaping. Each subtitle is rendered as a transparent PNG and overlaid via FFmpeg.',
  },
  {
    problem: 'Cloud TTS APIs are slow (2–8s delays)',
    solution: 'Runs a local Python microservice with edge-tts on port 5005. Zero network latency, unlimited voices, no rate limits.',
  },
  {
    problem: 'Voice-over duration doesn\'t match video length',
    solution: 'Dynamic tempo adjustment via FFmpeg atempo filter with chained graphs supporting extreme ratios (0.25x – 4.0x).',
  },
  {
    problem: 'Exports take 5-10 minutes — bad UX to wait',
    solution: 'Zustand notification store with localStorage persistence. Polling survives page navigation and refresh, fires browser notifications on completion.',
  },
];

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      {/* Ambient glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-500/[0.08] rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-fuchsia-500/[0.06] rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-5 sm:px-8 py-6 sm:py-10">
        {/* ═══════════ Top bar ═══════════ */}
        <div className="flex items-center justify-between mb-10 animate-fade-in-up">
          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            className="group inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            {isAuthenticated ? 'Back to Dashboard' : 'Back to Login'}
          </button>

          <Logo size="sm" linkTo={isAuthenticated ? '/dashboard' : '/login'} />
        </div>

        {/* ═══════════ HERO ═══════════ */}
        <section className="mb-16 animate-fade-in-up stagger-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            About · v1.0
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.05] tracking-tight mb-5">
            AI recap generation,
            <br />
            <span className="italic font-light text-violet-200/90">reimagined </span>
            <br />
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
              for Myanmar.
            </span>
          </h1>
          <p className="text-base text-gray-400 leading-relaxed max-w-xl">
            NarrateMM turns long videos into short recaps with AI-generated Burmese scripts,
            natural voice-overs, and perfectly rendered Myanmar subtitles — built for the
            next generation of content creators.
          </p>
        </section>

        {/* ═══════════ STORY ═══════════ */}
        <section className="mb-16 animate-fade-in-up stagger-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            The story
          </p>
          <div className="space-y-4 text-[15px] text-gray-400 leading-[1.75]">
            <p>
              Content creation in Myanmar faces a unique problem: <span className="text-gray-200">most video tools don't
              speak Burmese</span>. AI transcription services often mislabel Myanmar as another language.
              Cloud text-to-speech has awkward pronunciation. And FFmpeg's built-in subtitle
              renderer breaks Myanmar Unicode into unreadable characters.
            </p>
            <p>
              NarrateMM was built to solve all three — locally, quickly, and without compromising
              quality. It combines <span className="text-gray-200">Groq Whisper</span> for accurate transcription,
              <span className="text-gray-200"> Google Gemini</span> for natural Burmese scripts, and a
              <span className="text-gray-200"> custom Java AWT rendering engine</span> that renders Myanmar
              subtitles pixel-perfectly — something no off-the-shelf tool does correctly today.
            </p>
          </div>
        </section>

        {/* ═══════════ FEATURES ═══════════ */}
        <section className="mb-16 animate-fade-in-up stagger-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            What's inside
          </p>
          <h2 className="text-2xl font-bold text-white tracking-tight mb-6">
            Built for real workflows
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <f.icon className={`w-4 h-4 ${f.color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white mb-1">{f.title}</p>
                    <p className="text-[12px] text-gray-500 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════ TECHNICAL CHALLENGES ═══════════ */}
        <section className="mb-16 animate-fade-in-up stagger-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Under the hood
          </p>
          <h2 className="text-2xl font-bold text-white tracking-tight mb-6">
            Problems worth solving
          </h2>
          <div className="space-y-3">
            {challenges.map((c, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden"
              >
                <div className="px-5 py-3 border-b border-white/[0.04] flex items-center gap-2.5">
                  <span className="text-[10px] font-mono font-bold text-red-400/80">PROBLEM</span>
                  <span className="text-sm text-white font-medium">{c.problem}</span>
                </div>
                <div className="px-5 py-3.5 flex items-start gap-2.5">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 mt-0.5 flex-shrink-0">SOLUTION</span>
                  <p className="text-[13px] text-gray-400 leading-relaxed">{c.solution}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════ TECH STACK ═══════════ */}
        <section className="mb-16 animate-fade-in-up stagger-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Tech stack
          </p>
          <h2 className="text-2xl font-bold text-white tracking-tight mb-6">
            Powered by
          </h2>
          <div className="space-y-4">
            {techStack.map((group) => (
              <div key={group.category}>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
                    {group.category}
                  </span>
                  <span className="flex-1 h-px bg-white/[0.04]" />
                  <span className="text-[10px] text-gray-700 font-mono">{group.items.length}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/[0.03] border border-white/[0.06] text-gray-300 hover:border-violet-500/30 hover:text-violet-300 transition-all"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════ CREATOR ═══════════ */}
        <section className="mb-12 animate-fade-in-up stagger-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Built by
          </p>

          <div className="rounded-2xl bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/[0.06] p-6 relative overflow-hidden">
            <div className="absolute inset-0 mesh-bg opacity-30 pointer-events-none" />

            <div className="relative flex items-start gap-4 flex-wrap">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-violet-500/30 flex-shrink-0">
                ZH
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-white mb-0.5">Zarn Holland</h3>
                <p className="text-xs text-gray-500 mb-3">
                  Full-stack developer · Myanmar 🇲🇲
                </p>

                <p className="text-[13px] text-gray-400 leading-relaxed mb-4 max-w-md">
                  Built NarrateMM to help Myanmar content creators produce high-quality
                  recap content without fighting broken subtitle rendering or slow cloud APIs.
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href="https://github.com/zarn-chalamet/narratemm"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-gray-300 hover:text-white hover:border-violet-500/30 transition-all"
                    >
                    <GithubIcon className="w-3.5 h-3.5" />
                    GitHub
                    <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  <a
                    href="mailto:zarnn872@gmail.com"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-gray-300 hover:text-white hover:border-violet-500/30 transition-all"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════ ACKNOWLEDGMENTS ═══════════ */}
        <section className="mb-12 animate-fade-in-up stagger-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400 mb-3">
            Acknowledgments
          </p>
          <p className="text-[13px] text-gray-500 leading-[1.9]">
            Thanks to <span className="text-gray-300">SIL International</span> for the Padauk font ·
            <span className="text-gray-300"> Groq</span> for fast Whisper access ·
            <span className="text-gray-300"> Google</span> for Gemini AI ·
            <span className="text-gray-300"> Microsoft</span> for Edge TTS ·
            <span className="text-gray-300"> FFmpeg</span> and <span className="text-gray-300">yt-dlp</span> maintainers ·
            and the <span className="text-gray-300">Myanmar Unicode community</span>.
          </p>
        </section>

        {/* ═══════════ FOOTER ═══════════ */}
        <footer className="pt-8 border-t border-white/[0.04] animate-fade-in-up stagger-4">
          <div className="flex items-center justify-between flex-wrap gap-3 text-[11px]">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="font-mono">NarrateMM v1.0</span>
              <span className="text-gray-800">·</span>
              <span>MIT License</span>
              <span className="text-gray-800">·</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <span>Crafted in Myanmar</span>
              <span>🇲🇲</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};