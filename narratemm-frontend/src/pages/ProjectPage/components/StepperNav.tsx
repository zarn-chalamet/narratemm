import React from 'react';
import { Check } from 'lucide-react';
import type { Step } from '../types';

interface StepperNavProps {
  steps: Step[];
  currentStep: number;
  onStepClick: (id: number) => void;
}

export const StepperNav: React.FC<StepperNavProps> = ({ steps, currentStep, onStepClick }) => {
  return (
    <div className="relative">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          const isClickable = step.id <= currentStep;

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => isClickable && onStepClick(step.id)}
                disabled={!isClickable}
                className={`group flex flex-col items-center gap-2 z-10 ${
                  isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
                }`}
              >
                <div
                  className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                      : isCompleted
                      ? 'bg-emerald-500/[0.12] text-emerald-400 border border-emerald-500/30'
                      : 'bg-white/[0.03] text-gray-600 border border-white/[0.06]'
                  } ${isClickable && !isActive ? 'group-hover:border-violet-500/40 group-hover:text-violet-300' : ''}`}
                >
                  {isActive && (
                    <span className="absolute inset-0 rounded-xl bg-violet-500/40 blur-md -z-10 animate-pulse" />
                  )}
                  {isCompleted ? (
                    <Check className="w-[18px] h-[18px]" strokeWidth={2.5} />
                  ) : (
                    <step.icon className="w-[18px] h-[18px]" strokeWidth={2} />
                  )}
                </div>
                <div className="hidden sm:flex items-center gap-1.5">
                  <span className="text-[10px] text-gray-700 font-mono tabular-nums">
                    0{step.id}
                  </span>
                  <span
                    className={`text-[11px] font-semibold transition-colors ${
                      isActive
                        ? 'text-white'
                        : isCompleted
                        ? 'text-emerald-400'
                        : 'text-gray-600'
                    }`}
                  >
                    {step.name}
                  </span>
                </div>
              </button>

              {index < steps.length - 1 && (
                <div className="flex-1 h-px mx-1.5 sm:mx-2 relative overflow-hidden -mt-4 sm:-mt-6">
                  <div className="absolute inset-0 bg-white/[0.05]" />
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                      currentStep > step.id
                        ? 'bg-gradient-to-r from-emerald-500/60 to-emerald-400/60 w-full'
                        : 'w-0'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};