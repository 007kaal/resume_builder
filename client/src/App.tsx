import { useEffect, useState } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { useUIStore } from '@/store/uiStore';
import { useDebounce } from '@/hooks/useDebounce';
import { usePdfExport } from '@/hooks/usePdfExport';
import { createResume, fetchResumes, fetchResume, updateResume } from '@/api/resumeApi';
import { Header } from '@/components/layout/Header';
import {
  PersonalInfoForm,
  ExperienceForm,
  EducationForm,
  SkillsForm,
  ProjectsForm,
} from '@/components/form';
import { ResumePreview, PreviewControls } from '@/components/preview';
import { ChatPanel } from '@/components/chat';

function App() {
  const resume = useResumeStore((state) => state.resume);
  const setResume = useResumeStore((state) => state.setResume);
  const isLoading = useResumeStore((state) => state.isLoading);
  const setLoading = useResumeStore((state) => state.setLoading);
  const setSaving = useResumeStore((state) => state.setSaving);
  const setLastSaved = useResumeStore((state) => state.setLastSaved);
  const setError = useResumeStore((state) => state.setError);

  const showMobilePreview = useUIStore((state) => state.showMobilePreview);
  const toggleMobilePreview = useUIStore((state) => state.toggleMobilePreview);

  const [isChatOpen, setIsChatOpen] = useState(false);

  const { componentRef, exportToPdf } = usePdfExport();

  // Debounce resume data for auto-save
  const debouncedResume = useDebounce(resume, 1000);

  // Load or create resume on mount
  useEffect(() => {
    async function initResume() {
      setLoading(true);
      try {
        const resumes = await fetchResumes();
        if (resumes.length > 0) {
          // Load the most recent resume
          const loadedResume = await fetchResume(resumes[0].id);
          setResume(loadedResume);
        } else {
          // Create a new resume
          const newResume = await createResume();
          setResume(newResume);
        }
      } catch (error) {
        console.error('Failed to initialize resume:', error);
        setError('Failed to load resume. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    }

    initResume();
  }, [setResume, setLoading, setError]);

  // Auto-save when resume changes
  useEffect(() => {
    async function saveResume() {
      if (!debouncedResume?.id) return;

      setSaving(true);
      try {
        await updateResume(debouncedResume.id, {
          selectedTemplate: debouncedResume.selectedTemplate,
          personalInfo: debouncedResume.personalInfo,
          experiences: debouncedResume.experiences,
          education: debouncedResume.education,
          skillCategories: debouncedResume.skillCategories,
          projects: debouncedResume.projects,
        });
        setLastSaved(new Date());
      } catch (error) {
        console.error('Failed to save resume:', error);
      } finally {
        setSaving(false);
      }
    }

    saveResume();
  }, [debouncedResume, setSaving, setLastSaved]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading your resume...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Header onToggleView={toggleMobilePreview} showMobilePreview={showMobilePreview} />

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Form Section */}
        <div
          className={`
            w-full lg:w-1/2 overflow-y-auto bg-slate-50 border-r border-slate-200
            ${showMobilePreview ? 'hidden lg:block' : 'block'}
          `}
        >
          <div className="p-6 space-y-4">
            <PersonalInfoForm />
            <ExperienceForm />
            <EducationForm />
            <SkillsForm />
            <ProjectsForm />
          </div>
        </div>

        {/* Preview Section */}
        <div
          className={`
            w-full lg:w-1/2 flex flex-col
            ${!showMobilePreview ? 'hidden lg:flex' : 'flex'}
          `}
        >
          <PreviewControls onExport={exportToPdf} />
          <ResumePreview ref={componentRef} className="flex-1" />
        </div>
      </div>

      {/* Chat Panel */}
      <ChatPanel isOpen={isChatOpen} onToggle={() => setIsChatOpen(!isChatOpen)} />
    </div>
  );
}

export default App;
