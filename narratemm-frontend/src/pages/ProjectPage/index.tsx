import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectStore } from '../../store/projectStore';

// Steps
import { Step1Upload }     from './steps/Step1Upload';
import { Step2Transcribe } from './steps/Step2Transcribe';
import { Step3Script }     from './steps/Step3Script';
import { Step4VoiceOver }  from './steps/Step4VoiceOver';
import { Step5Edit }       from './steps/Step5Edit';
import { Step6Export }     from './steps/Step6Export';

// Layout components
import { PageHeader }  from './components/PageHeader';
import { StepperNav }  from './components/StepperNav';
import { ActionBar }   from './components/ActionBar';

// Shared
import { STEPS, getDefaultExportSettings } from './constants';

export const ProjectPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjectStore();

  const project = projects.find((p: any) => p.id === id);

  // ─── Wizard state ─────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(1);
  const [transcript, setTranscript] = useState<any>(null);
  const [script, setScript] = useState<any>(null);
  const [editedContent, setEditedContent] = useState('');
  const [voiceOver, setVoiceOver] = useState<any>(null);
  const [exportJob, setExportJob] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const [exportSettings, setExportSettings] = useState<any>(() =>
    getDefaultExportSettings(project?.aspectRatio || '9:16')
  );

  // ─── Redirect if project not found ────────────────────────
  useEffect(() => {
    if (!project) navigate('/dashboard');
  }, [project, navigate]);

  if (!project) return null;

  // ─── Navigation helpers ───────────────────────────────────
  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, STEPS.length));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));
  const updateExportProgress = (p: number) =>
    setExportJob((job: any) => (job ? { ...job, progress: p } : job));

  // ─── Step router ──────────────────────────────────────────
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <Step1Upload project={project} onNext={nextStep} />;
      case 2:
        return (
          <Step2Transcribe
            project={project}
            transcript={transcript}
            setTranscript={setTranscript}
            isProcessing={isProcessing}
            setIsProcessing={setIsProcessing}
            onNext={nextStep}
          />
        );
      case 3:
        return (
          <Step3Script
            project={project}
            script={script}
            setScript={setScript}
            editedContent={editedContent}
            setEditedContent={setEditedContent}
            isProcessing={isProcessing}
            setIsProcessing={setIsProcessing}
            onNext={nextStep}
          />
        );
      case 4:
        return (
          <Step4VoiceOver
            project={project}
            voiceOver={voiceOver}
            setVoiceOver={setVoiceOver}
            editedContent={editedContent}
            isProcessing={isProcessing}
            setIsProcessing={setIsProcessing}
            onNext={nextStep}
          />
        );
      case 5:
        return (
          <Step5Edit
            exportSettings={exportSettings}
            setExportSettings={setExportSettings}
            onNext={nextStep}
            projectId={project.id}
            script={script}
          />
        );
      case 6:
        return (
          <Step6Export
            project={project}
            exportSettings={exportSettings}
            exportJob={exportJob}
            setExportJob={setExportJob}
            updateProgress={updateExportProgress}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Ambient background glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-500/[0.08] rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-fuchsia-500/[0.08] rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="relative max-w-[1400px] mx-auto space-y-4 lg:space-y-5 animate-fade-in pb-8">
        {/* Header */}
        <PageHeader
          title={project.title}
          currentStep={currentStep}
          totalSteps={STEPS.length}
        />

        {/* Stepper */}
        <StepperNav
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={setCurrentStep}
        />

        {/* Content card */}
        <div className="relative">
          <div className="absolute -inset-px bg-gradient-to-br from-violet-500/20 via-transparent to-fuchsia-500/20 rounded-3xl blur-sm opacity-60" />
          <div className="relative bg-gradient-to-br from-[#0d0d14] to-[#0a0a10] border border-white/[0.06] rounded-3xl overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/[0.04] rounded-full blur-3xl pointer-events-none" />
            <div className="relative p-5 sm:p-6 lg:p-8">
              {renderStepContent()}
            </div>
          </div>
        </div>

        {/* Action bar */}
        <ActionBar
          steps={STEPS}
          currentStep={currentStep}
          isProcessing={isProcessing}
          onPrev={prevStep}
          onNext={nextStep}
        />
      </div>
    </>
  );
};