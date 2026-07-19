import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { Step } from '../types';

interface ActionBarProps {
  steps: Step[];
  currentStep: number;
  isProcessing: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  steps, currentStep, isProcessing, onPrev, onNext,
}) => {
  const currentStepInfo = steps[currentStep - 1];
  const isLastStep = currentStep === steps.length;

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      {/* Previous button */}
      <Button
        variant="ghost"
        onClick={onPrev}
        disabled={currentStep === 1}
        leftIcon={<ArrowLeft className="w-4 h-4" />}
        size="sm"
      >
        Previous
      </Button>

      {/* Center label (desktop only) */}
      <div className="hidden md:flex items-center gap-2 text-[11px] text-gray-500">
        <span className="w-1 h-1 rounded-full bg-violet-400" />
        <span className="text-violet-300 font-semibold uppercase tracking-wider">
          {currentStepInfo.name}
        </span>
        <span className="text-gray-700">·</span>
        <span>{currentStepInfo.description}</span>
        <span className="w-1 h-1 rounded-full bg-violet-400" />
      </div>

      {/* Next button — hidden on last step */}
      {!isLastStep ? (
        <Button
          onClick={onNext}
          disabled={isProcessing}
          rightIcon={<ArrowRight className="w-4 h-4" />}
          size="sm"
        >
          {currentStep === 5 ? 'Start Export' : 'Next Step'}
        </Button>
      ) : (
        // Invisible spacer to keep "Previous" left-aligned
        <div className="w-[1px]" />
      )}
    </div>
  );
};