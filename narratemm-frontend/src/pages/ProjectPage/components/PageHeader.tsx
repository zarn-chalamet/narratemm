import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { isBurmese } from '../utils';

interface PageHeaderProps {
  title: string;
  currentStep: number;
  totalSteps: number;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, currentStep, totalSteps }) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          onClick={() => navigate('/dashboard')}
          className="group flex-shrink-0 w-9 h-9 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-violet-500/40 text-gray-400 hover:text-violet-300 flex items-center justify-center transition-all"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1">
            <span>Dashboard</span>
            <span className="text-gray-700">/</span>
            <span className="text-violet-400 font-medium">Project</span>
          </div>
          <h1
            className={`
              font-bold text-white leading-tight truncate
              ${isBurmese(title)
                ? 'font-burmese text-base sm:text-lg leading-[1.6]'
                : 'text-lg sm:text-xl lg:text-2xl'
              }
            `}
            title={title}
          >
            {title}
          </h1>
        </div>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm flex-shrink-0">
        <span className="relative flex w-1.5 h-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
        </span>
        <span className="text-[10px] font-semibold text-violet-300 uppercase tracking-wider">
          Step {currentStep} / {totalSteps}
        </span>
      </div>
    </div>
  );
};