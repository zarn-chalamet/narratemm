import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, ArrowUpRight, Play, Sparkles, Film, TrendingUp,
  Clock, CheckCircle2, ArrowRight, Zap, Calendar
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useProjectStore } from '../store/projectStore';
import { ProjectCard } from '../components/ProjectCard';
import { useProjectThumbnail } from '../components/hooks/useProjectThumbnail';

// ═══════════════════════════════════════════════════════════════
// Constants & Pure Helper Functions (outside component for lint)
// ═══════════════════════════════════════════════════════════════
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  draft: { label: 'Draft', color: 'text-gray-400', bg: 'bg-gray-500/10' },
  transcribing: { label: 'Transcribing', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  scripting: { label: 'Writing Script', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  voiceover: { label: 'Generating Voice', color: 'text-pink-400', bg: 'bg-pink-500/10' },
  editing: { label: 'Editing', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  exporting: { label: 'Exporting', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  done: { label: 'Completed', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  failed: { label: 'Failed', color: 'text-red-400', bg: 'bg-red-500/10' },
};

function isBurmese(text: string): boolean {
  return /[\u1000-\u109F\uAA60-\uAA7F]/.test(text || '');
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function computeStats(projects: any[]) {
  const weekAgo = Date.now() - WEEK_MS;
  const done = projects.filter(p => p.status === 'done').length;
  const inProg = projects.filter(p => !['done', 'failed'].includes(p.status)).length;
  const thisWeek = projects.filter(p => new Date(p.createdAt).getTime() > weekAgo).length;
  const completionRate = projects.length ? Math.round((done / projects.length) * 100) : 0;

  return [
    { label: 'Total', sublabel: 'All projects', value: projects.length, icon: Film, gradient: 'from-violet-500 to-purple-600' },
    { label: 'Completed', sublabel: `${completionRate}% success rate`, value: done, icon: CheckCircle2, gradient: 'from-emerald-500 to-green-600' },
    { label: 'In Progress', sublabel: 'Currently active', value: inProg, icon: Clock, gradient: 'from-blue-500 to-cyan-600' },
    { label: 'This Week', sublabel: 'New creations', value: thisWeek, icon: Zap, gradient: 'from-orange-500 to-amber-600' },
  ];
}

// ═══════════════════════════════════════════════════════════════
// HERO CARD — Massive featured project
// ═══════════════════════════════════════════════════════════════
const HeroProjectCard: React.FC<{ project: any }> = ({ project }) => {
  const thumbnailUrl = useProjectThumbnail(project.id);
  const status = statusConfig[project.status] || statusConfig.draft;
  const isInProgress = !['done', 'failed'].includes(project.status);

  return (
    <Link to={`/project/${project.id}`} className="group block h-full">
      <div className="relative h-full min-h-[400px] rounded-3xl overflow-hidden border border-white/[0.08] bg-[#0d0d14] hover-lift">
        {/* Background thumbnail (blurred, immersive) */}
        {thumbnailUrl && (
          <>
            <img
              src={thumbnailUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-40 group-hover:opacity-60 transition-opacity duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#0d0d14]/60 via-[#0d0d14]/80 to-[#0d0d14]" />
          </>
        )}
        <div className="absolute inset-0 mesh-bg opacity-60" />

        <div className="relative h-full grid lg:grid-cols-[1fr_1.1fr] gap-0">
          {/* LEFT — Text content */}
          <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col justify-between order-2 lg:order-1">
            <div>
              <div className="flex items-center gap-2 mb-6">
                {isInProgress ? (
                  <div className="relative flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30">
                    <span className="relative flex w-1.5 h-1.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
                    </span>
                    <span className="text-[11px] font-semibold text-violet-300 uppercase tracking-wider">Resume Editing</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                    <Sparkles className="w-3 h-3 text-violet-400" />
                    <span className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Latest Project</span>
                  </div>
                )}
                <div className={`px-2.5 py-1 rounded-full ${status.bg} border border-white/5`}>
                  <span className={`text-[11px] font-semibold ${status.color}`}>{status.label}</span>
                </div>
              </div>

              <h2 
                className={`
                  font-display font-bold text-white leading-[1.05] mb-4 line-clamp-3 
                  group-hover:text-gradient-violet transition-all
                  ${isBurmese(project.title) 
                    ? 'font-burmese text-xl sm:text-2xl lg:text-3xl leading-[1.4]' 
                    : 'text-3xl sm:text-4xl lg:text-5xl'
                  }
                `}
              >
                {project.title}
              </h2>

              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-700" />
                <span className="font-mono">{project.aspectRatio}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-8">
              <div className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-white text-black font-semibold text-sm shadow-2xl group-hover:scale-[1.02] transition-transform">
                <Play className="w-4 h-4 fill-black" />
                {isInProgress ? 'Continue' : 'Open Project'}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>

          {/* RIGHT — Thumbnail visual */}
          <div className="relative aspect-video lg:aspect-auto lg:h-full min-h-[240px] overflow-hidden order-1 lg:order-2">
            {thumbnailUrl ? (
              <>
                <img
                  src={thumbnailUrl}
                  alt={project.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d14] via-[#0d0d14]/40 to-transparent lg:from-[#0d0d14] lg:via-transparent" />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500/10 to-purple-500/5">
                <Film className="w-20 h-20 text-violet-400/30" />
              </div>
            )}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
    </Link>
  );
};

// ═══════════════════════════════════════════════════════════════
// COMPACT STAT PANEL — Vertical elegant stack
// ═══════════════════════════════════════════════════════════════
const StatsPanel: React.FC<{ stats: ReturnType<typeof computeStats> }> = ({ stats }) => (
  <div className="h-full rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0d0d14] to-[#08080c] overflow-hidden relative">
    <div className="absolute inset-0 grid-bg opacity-30" />
    
    <div className="relative p-6 lg:p-7 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Overview</h3>
          <p className="text-sm text-gray-300 mt-1">Your creative pulse</p>
        </div>
        <div className="p-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <TrendingUp className="w-4 h-4 text-violet-400" />
        </div>
      </div>

      <div className="flex-1 flex flex-col divide-y divide-white/[0.06]">
        {stats.map((stat, i) => (
          <div 
            key={stat.label} 
            className="flex items-center justify-between py-4 first:pt-2 last:pb-2 animate-count"
            style={{ animationDelay: `${0.1 + i * 0.08}s` }}
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-400">{stat.label}</p>
                {stat.sublabel && <p className="text-[11px] text-gray-600">{stat.sublabel}</p>}
              </div>
            </div>
            <div className="font-display text-3xl font-bold text-white tabular-nums">
              {stat.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════
export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { projects, isLoading, error, loadProjects } = useProjectStore();

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const greeting = useMemo(() => getGreeting(), []);

  const featuredProject = useMemo(() => {
    return projects.find(p => !['done', 'failed', 'draft'].includes(p.status))
      || projects[0] || null;
  }, [projects]);

  const stats = useMemo(() => computeStats(projects), [projects]);

  const recentProjects = projects.slice(0, 6);

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 lg:space-y-10">
      {/* ═══════════ Compact Header ═══════════ */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 animate-fade-in-up">
        <div>
          <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-2 flex items-center gap-2">
            <span className="w-6 h-px bg-violet-400" />
            {greeting}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-none tracking-tight">
            Hey, <span className="text-gradient-mesh">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-sm text-gray-500 mt-3 flex items-center gap-2">
            <span className="font-burmese text-gray-400">မင်္ဂလာပါ</span>
            <span className="w-1 h-1 rounded-full bg-gray-700" />
            <span>Let's create something worth watching.</span>
          </p>
        </div>

        <Link 
          to="/new-project" 
          className="group relative inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-black font-semibold text-sm shadow-2xl hover:scale-[1.02] transition-all self-start sm:self-end"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          New Project
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </Link>
      </header>

      {/* ═══════════ Hero Split Layout ═══════════ */}
      {!isLoading && featuredProject && (
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5 lg:gap-6 animate-fade-in-up stagger-1">
          <HeroProjectCard project={featuredProject} />
          <StatsPanel stats={stats} />
        </div>
      )}

      {/* No projects fallback */}
      {!isLoading && !featuredProject && (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0d0d14] p-12 lg:p-20 text-center relative overflow-hidden animate-fade-in-up">
          <div className="absolute inset-0 mesh-bg opacity-70" />
          <div className="absolute inset-0 grid-bg opacity-40" />
          <div className="relative">
            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/30 flex items-center justify-center animate-float glow-violet">
              <Film className="w-10 h-10 text-violet-300" />
            </div>
            <h3 className="font-display text-3xl font-bold text-white mb-2">
              Your canvas awaits
            </h3>
            <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto">
              Turn any video into an engaging Burmese recap in minutes.
            </p>
            <Link 
              to="/new-project"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-black font-semibold text-sm shadow-2xl hover:scale-[1.02] transition-transform"
            >
              <Sparkles className="w-4 h-4" />
              Start Your First Project
            </Link>
          </div>
        </div>
      )}

      {/* ═══════════ Recent Projects ═══════════ */}
      {(isLoading || projects.length > 0) && (
        <section className="animate-fade-in-up stagger-3">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Recent work
              </h2>
              <p className="text-xs text-gray-500 mt-1.5">
                {projects.length} project{projects.length !== 1 ? 's' : ''} in your library
              </p>
            </div>
            <Link 
              to="/history" 
              className="group inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white font-medium transition-colors"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>

          {error && (
            <div className="p-4 mb-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden bg-[#0d0d14] border border-white/[0.06]">
                  <div className="aspect-video animate-shimmer" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-white/[0.06] rounded animate-shimmer w-3/4" />
                    <div className="h-3 bg-white/[0.06] rounded animate-shimmer w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentProjects.map((project, i) => {
                const status = statusConfig[project.status] || statusConfig.draft;
                return (
                  <div 
                    key={project.id} 
                    className="animate-fade-in-up" 
                    style={{ animationDelay: `${0.1 + i * 0.06}s` }}
                  >
                    <ProjectCard project={project} status={status} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};