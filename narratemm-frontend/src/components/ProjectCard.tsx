import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Trash2, Play, Calendar } from 'lucide-react';
import { useProjectThumbnail } from '../components/hooks/useProjectThumbnail';
import { useProjectStore } from '../store/projectStore';
import { DeleteModal } from './ui/DeleteModal';
import type { ProjectResponse } from '../services/projectService';

interface ProjectCardProps {
  project: ProjectResponse;
  status: { label: string; color: string; bg: string };
}

function isBurmese(text: string): boolean {
  return /[\u1000-\u109F\uAA60-\uAA7F]/.test(text || '');
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, status }) => {
  const thumbnailUrl = useProjectThumbnail(project.id);
  const { deleteProject } = useProjectStore();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProject(project.id);
    } catch (err) {
      console.error('Failed to delete:', err);
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirm(false);
  };

  return (
    <>
      <Link to={`/project/${project.id}`} className="block group">
        <div
          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d0d14]
                     transition-all duration-300 hover:border-violet-500/40 
                     hover:shadow-2xl hover:shadow-violet-500/10 hover-lift"
        >
          {/* ═══════════ Thumbnail Section ═══════════ */}
          <div className="relative aspect-video bg-gradient-to-br from-[#1a1a24] to-[#0d0d14] overflow-hidden">
            {thumbnailUrl ? (
              <>
                {!imageLoaded && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a24] to-[#0d0d14] animate-shimmer" />
                )}
                <img
                  src={thumbnailUrl}
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-50 
                          ${imageLoaded ? 'opacity-50' : 'opacity-0'}`}
                />
                <img
                  src={thumbnailUrl}
                  alt={project.title}
                  onLoad={() => setImageLoaded(true)}
                  className={`relative w-full h-full object-contain transition-all duration-500 
                          group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                />
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/20">
                  <Film className="w-8 h-8 text-violet-400/60" />
                </div>
                <span className="text-xs text-gray-600">No preview</span>
              </div>
            )}

            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Play icon on hover (desktop only) */}
            {thumbnailUrl && (
              <div className="hidden sm:flex absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                <div className="p-4 rounded-full bg-violet-500/90 backdrop-blur-sm shadow-2xl shadow-violet-500/50 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                  <Play className="w-6 h-6 text-white fill-white" />
                </div>
              </div>
            )}

            {/* Top badges */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              <div className="px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-lg border border-white/10 shadow-lg">
                <span className="text-xs font-mono font-medium text-white">{project.aspectRatio}</span>
              </div>
              <div className={`px-2.5 py-1 ${status.bg} backdrop-blur-md rounded-lg border border-white/5 shadow-lg`}>
                <span className={`text-xs font-semibold ${status.color}`}>{status.label}</span>
              </div>
            </div>

            {/* Delete button — always visible on mobile, hover-only on desktop */}
            <button
              onClick={handleDeleteClick}
              className="absolute bottom-3 right-3 p-2 bg-black/70 hover:bg-red-500 backdrop-blur-md rounded-lg text-white border border-white/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-lg hover:shadow-red-500/50 z-20"
              title="Delete project"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* ═══════════ Card Body ═══════════ */}
          <div className="p-4">
            <h3
              className={`font-semibold text-white mb-1.5 line-clamp-1 group-hover:text-violet-300 transition-colors duration-200 ${
                isBurmese(project.title) 
                  ? 'font-burmese text-xs sm:text-sm leading-relaxed' 
                  : 'text-sm sm:text-base'
              }`}
            >
              {project.title}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(project.createdAt)}</span>
            </div>
          </div>

          {/* Bottom accent line */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
      </Link>

      {/* Delete Modal (rendered via portal) */}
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