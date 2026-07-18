import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Film, Plus, Calendar, X, 
  Sparkles, Trash2, ArrowUpRight,
  LayoutGrid, List as ListIcon, SlidersHorizontal, Filter,
} from 'lucide-react';
import { useProjectStore } from '../store/projectStore';
import { ProjectCard } from '../components/ProjectCard';
import { SelectField } from '../components/ui/SelectField';
import { useProjectThumbnail } from '../components/hooks/useProjectThumbnail';
import { STATUS_OPTIONS, getStatusStyle } from '../constants/ProjectStatus';
import { DeleteModal } from '../components/ui/DeleteModal';
import type { StatusStyle } from '../constants/ProjectStatus';
import type { ProjectResponse } from '../services/projectService';

const SORT_OPTIONS = [
  { value: 'newest',    label: 'Newest First' },
  { value: 'oldest',    label: 'Oldest First' },
  { value: 'name',      label: 'Name (A-Z)'   },
  { value: 'name-desc', label: 'Name (Z-A)'   },
] as const;

const MAX_QUICK_FILTERS = 5;
type ViewMode = 'grid' | 'list';

const formatDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

const sortProjects = (list: ProjectResponse[], sortBy: string): ProjectResponse[] => {
  const sorted = [...list];
  switch (sortBy) {
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    case 'name':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'name-desc':
      return sorted.sort((a, b) => b.title.localeCompare(a.title));
    default:
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
};

// ═══════════════════════════════════════════════════════════════
// PAGE HEADER
// ═══════════════════════════════════════════════════════════════
const PageHeader: React.FC<{ projectCount: number }> = ({ projectCount }) => (
  <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 animate-fade-in-up">
    <div>
      <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-2 flex items-center gap-2">
        <span className="w-6 h-px bg-violet-400" />
        Your Library
      </p>
      <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-none tracking-tight">
        Project <span className="text-gradient-mesh">History</span>
      </h1>
      <p className="text-sm text-gray-500 mt-3">
        {projectCount === 0
          ? 'Your creative work will appear here'
          : `${projectCount} ${projectCount === 1 ? 'project' : 'projects'} in your collection`}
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
);

// ═══════════════════════════════════════════════════════════════
// SEARCH INPUT
// ═══════════════════════════════════════════════════════════════
const SearchInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => (
  <div className="relative flex-1">
    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
    <input
      type="text"
      placeholder="Search by project title..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full pl-11 pr-10 py-3 bg-[#0d0d14] border border-white/[0.08] rounded-xl
                 text-white text-sm placeholder:text-gray-600
                 focus:outline-none focus:border-violet-500/50 focus:bg-[#0f0f18]
                 transition-all"
    />
    {value && (
      <button
        onClick={() => onChange('')}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg
                   text-gray-500 hover:text-white hover:bg-white/10 transition-all"
      >
        <X className="w-4 h-4" />
      </button>
    )}
  </div>
);

// ═══════════════════════════════════════════════════════════════
// VIEW TOGGLE (desktop only)
// ═══════════════════════════════════════════════════════════════
const ViewToggle: React.FC<{
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
}> = ({ viewMode, onChange }) => {
  const modes: { mode: ViewMode; icon: React.ReactNode; title: string }[] = [
    { mode: 'grid', icon: <LayoutGrid className="w-4 h-4" />, title: 'Grid view' },
    { mode: 'list', icon: <ListIcon className="w-4 h-4" />, title: 'List view' },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-[#0d0d14] border border-white/[0.08] rounded-xl">
      {modes.map(({ mode, icon, title }) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          title={title}
          className={`p-2 rounded-lg transition-all ${
            viewMode === mode
              ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
              : 'text-gray-500 hover:text-white'
          }`}
        >
          {icon}
        </button>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// QUICK FILTERS
// ═══════════════════════════════════════════════════════════════
const QuickFilters: React.FC<{
  statusFilter: string;
  statusCounts: Record<string, number>;
  hasFilters: boolean;
  onFilterChange: (value: string) => void;
  onClear: () => void;
}> = ({ statusFilter, statusCounts, hasFilters, onFilterChange, onClear }) => {
  const chips = useMemo(
    () =>
      STATUS_OPTIONS
        .filter((opt) => opt.value === 'all' || (statusCounts[opt.value] ?? 0) > 0)
        .slice(0, MAX_QUICK_FILTERS),
    [statusCounts],
  );

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {chips.map((opt) => {
        const isActive = statusFilter === opt.value;
        const count = statusCounts[opt.value] ?? 0;
        return (
          <button
            key={opt.value}
            onClick={() => onFilterChange(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
              isActive
                ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/10 text-white border border-violet-500/40'
                : 'bg-[#0d0d14] text-gray-400 border border-white/[0.08] hover:border-white/[0.15] hover:text-white'
            }`}
          >
            <span>{opt.label}</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold ${
              isActive ? 'bg-white/10 text-white' : 'bg-white/[0.06] text-gray-500'
            }`}>
              {count}
            </span>
          </button>
        );
      })}

      {hasFilters && (
        <button
          onClick={onClear}
          className="px-3 py-1.5 rounded-lg text-xs font-medium
                     bg-red-500/10 text-red-400 border border-red-500/30
                     hover:bg-red-500/20 transition-all flex items-center gap-1.5"
        >
          <X className="w-3 h-3" />
          Clear
        </button>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// LOADING SKELETON
// ═══════════════════════════════════════════════════════════════
const LoadingSkeleton: React.FC<{ viewMode: ViewMode }> = ({ viewMode }) => {
  if (viewMode === 'list') {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden bg-[#0d0d14] border border-white/[0.06]">
            <div className="flex flex-col sm:flex-row">
              <div className="w-full sm:w-56 aspect-video sm:aspect-[16/10] animate-shimmer" />
              <div className="flex-1 p-5 space-y-3">
                <div className="h-4 bg-white/[0.06] rounded animate-shimmer w-3/4" />
                <div className="h-3 bg-white/[0.06] rounded animate-shimmer w-1/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-2xl overflow-hidden bg-[#0d0d14] border border-white/[0.06]">
          <div className="aspect-video animate-shimmer" />
          <div className="p-4 space-y-2">
            <div className="h-4 bg-white/[0.06] rounded animate-shimmer w-3/4" />
            <div className="h-3 bg-white/[0.06] rounded animate-shimmer w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// EMPTY STATE
// ═══════════════════════════════════════════════════════════════
const EmptyState: React.FC<{
  hasFilters: boolean;
  onClearFilters: () => void;
}> = ({ hasFilters, onClearFilters }) => (
  <div className="rounded-3xl border border-white/[0.08] bg-[#0d0d14] p-12 lg:p-20 text-center relative overflow-hidden animate-fade-in-up">
    <div className="absolute inset-0 mesh-bg opacity-70" />
    <div className="absolute inset-0 grid-bg opacity-40" />
    <div className="relative">
      <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/30 flex items-center justify-center animate-float glow-violet">
        {hasFilters
          ? <Search className="w-10 h-10 text-violet-300" />
          : <Sparkles className="w-10 h-10 text-violet-300" />}
      </div>
      <h3 className="font-display text-3xl font-bold text-white mb-2">
        {hasFilters ? 'No matching projects' : 'No projects yet'}
      </h3>
      <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto">
        {hasFilters
          ? "Try adjusting your search or filters to find what you're looking for."
          : 'Start your journey by creating your first Burmese recap project.'}
      </p>
      {hasFilters ? (
        <button
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] text-white font-semibold text-sm transition-all border border-white/[0.1]"
        >
          <X className="w-4 h-4" />
          Clear All Filters
        </button>
      ) : (
        <Link
          to="/new-project"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-black font-semibold text-sm shadow-2xl hover:scale-[1.02] transition-transform"
        >
          <Sparkles className="w-4 h-4" />
          Create First Project
        </Link>
      )}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// THUMBNAIL (for list view)
// ═══════════════════════════════════════════════════════════════
const Thumbnail: React.FC<{
  projectId: string;
  title: string;
  aspectRatio: string;
}> = ({ projectId, title, aspectRatio }) => {
  const thumbnailUrl = useProjectThumbnail(projectId);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full sm:w-56 aspect-video sm:aspect-[16/10] bg-gradient-to-br from-[#1a1a24] to-[#0d0d14] overflow-hidden flex-shrink-0">
      {thumbnailUrl ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a24] to-[#0d0d14] animate-shimmer" />
          )}
          <img
            src={thumbnailUrl}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover scale-110 blur-2xl ${loaded ? 'opacity-40' : 'opacity-0'}`}
          />
          <img
            src={thumbnailUrl}
            alt={title}
            onLoad={() => setLoaded(true)}
            className={`relative w-full h-full object-contain transition-all duration-500 group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2">
          <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
            <Film className="w-6 h-6 text-violet-400/60" />
          </div>
        </div>
      )}
      <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-md border border-white/10">
        <span className="text-[10px] font-mono font-medium text-white">{aspectRatio}</span>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// PROJECT LIST ITEM
// ═══════════════════════════════════════════════════════════════
const ProjectListItem: React.FC<{
  project: ProjectResponse;
  status: StatusStyle;
}> = ({ project, status }) => {
  const { deleteProject } = useProjectStore();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDeleteClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    setIsDeleting(true);
    try {
      await deleteProject(project.id);
    } catch (err) {
      console.error('Failed to delete:', err);
      setIsDeleting(false);
      setShowConfirm(false);
    }
  }, [deleteProject, project.id]);

  const handleCancelDelete = useCallback(() => {
    setShowConfirm(false);
  }, []);

  return (
    <>
      <Link to={`/project/${project.id}`} className="block group">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d0d14] transition-all duration-300 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/10 hover-lift">
          <div className="flex flex-col sm:flex-row">
            <Thumbnail
              projectId={project.id}
              title={project.title}
              aspectRatio={project.aspectRatio}
            />

            <div className="flex-1 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white text-base sm:text-lg mb-2 line-clamp-1 group-hover:text-violet-300 transition-colors">
                  {project.title}
                </h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(project.createdAt)}</span>
                  </div>
                  <span className="w-1 h-1 rounded-full bg-gray-700" />
                  <span className="font-mono">{project.aspectRatio}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <div className={`flex items-center gap-2 px-3 py-2 ${status.bg} rounded-xl border border-white/5`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
                  <span className={`text-xs font-semibold ${status.color}`}>{status.label}</span>
                </div>
                <button
                  onClick={handleDeleteClick}
                  className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-red-500/20 border border-white/[0.06] hover:border-red-500/50 text-gray-500 hover:text-red-400 transition-all opacity-100 sm:opacity-60 sm:group-hover:opacity-100"
                  title="Delete project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
      </Link>

      {showConfirm && (
        <DeleteModal
          title="Delete this project?"
          itemName={project.title}
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </>
  );
};

// ═══════════════════════════════════════════════════════════════
// PROJECT LIST RENDERER
// ═══════════════════════════════════════════════════════════════
const ProjectList: React.FC<{
  projects: ProjectResponse[];
  viewMode: ViewMode;
}> = ({ projects, viewMode }) => {
  if (viewMode === 'grid') {
    return (
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project, i) => (
          <div
            key={project.id}
            className="animate-fade-in-up"
            style={{ animationDelay: `${0.05 + i * 0.04}s` }}
          >
            <ProjectCard
              project={project}
              status={getStatusStyle(project.status)}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {projects.map((project, i) => (
        <div
          key={project.id}
          className="animate-fade-in-up"
          style={{ animationDelay: `${0.05 + i * 0.04}s` }}
        >
          <ProjectListItem
            project={project}
            status={getStatusStyle(project.status)}
          />
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export const HistoryPage: React.FC = () => {
  const { projects, isLoading, loadProjects } = useProjectStore();

  const [searchQuery, setSearchQuery]   = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy]             = useState('newest');
  const [viewMode, setViewMode]         = useState<ViewMode>('grid');

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasFilters = Boolean(searchQuery) || statusFilter !== 'all';

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
  }, []);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.toLowerCase();
    const filtered = projects.filter((p) => {
      const matchesSearch = p.title.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    return sortProjects(filtered, sortBy);
  }, [projects, searchQuery, statusFilter, sortBy]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: projects.length };
    projects.forEach((p) => {
      counts[p.status] = (counts[p.status] || 0) + 1;
    });
    return counts;
  }, [projects]);

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 lg:space-y-10">
      <PageHeader projectCount={projects.length} />

      {/* Search + Filters bar */}
      {projects.length > 0 && (
        <div className="space-y-4 animate-fade-in-up stagger-1">
          <div className="flex flex-col lg:flex-row gap-3">
            <SearchInput value={searchQuery} onChange={setSearchQuery} />
            <SelectField
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_OPTIONS}
              icon={<Filter className="w-4 h-4" />}
            />
            <SelectField
              value={sortBy}
              onChange={setSortBy}
              options={SORT_OPTIONS}
              icon={<SlidersHorizontal className="w-4 h-4" />}
            />
            {/* ViewToggle hidden on mobile */}
            <div className="hidden lg:block">
              <ViewToggle viewMode={viewMode} onChange={setViewMode} />
            </div>
          </div>

          <QuickFilters
            statusFilter={statusFilter}
            statusCounts={statusCounts}
            hasFilters={hasFilters}
            onFilterChange={setStatusFilter}
            onClear={clearFilters}
          />
        </div>
      )}

      {/* Results summary */}
      {!isLoading && projects.length > 0 && (
        <div className="flex items-center justify-between animate-fade-in-up stagger-2">
          <p className="text-sm text-gray-500">
            Showing <span className="text-white font-semibold">{filteredProjects.length}</span>
            {' '}of{' '}
            <span className="text-white font-semibold">{projects.length}</span> projects
          </p>
        </div>
      )}

      {/* Content */}
      <div className="animate-fade-in-up stagger-3">
        {isLoading ? (
          <LoadingSkeleton viewMode={viewMode} />
        ) : filteredProjects.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClearFilters={clearFilters} />
        ) : (
          <>
            {/* Mobile: always grid */}
            <div className="lg:hidden">
              <ProjectList projects={filteredProjects} viewMode="grid" />
            </div>
            {/* Desktop: respects user's viewMode choice */}
            <div className="hidden lg:block">
              <ProjectList projects={filteredProjects} viewMode={viewMode} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};