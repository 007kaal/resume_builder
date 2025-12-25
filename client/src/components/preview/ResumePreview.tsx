import { forwardRef } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { useUIStore } from '@/store/uiStore';
import { getTemplate } from '@/templates';
import type { TemplateId } from '@/types/resume.types';

interface ResumePreviewProps {
  className?: string;
}

export const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ className = '' }, ref) => {
    const resume = useResumeStore((state) => state.resume);
    const previewZoom = useUIStore((state) => state.previewZoom);

    if (!resume) {
      return (
        <div className={`flex items-center justify-center ${className}`}>
          <p className="text-slate-500">Loading preview...</p>
        </div>
      );
    }

    const TemplateComponent = getTemplate(resume.selectedTemplate as TemplateId);

    return (
      <div className={`relative overflow-auto bg-slate-100 ${className}`}>
        <div
          className="flex justify-center p-8 origin-top"
          style={{
            transform: `scale(${previewZoom / 100})`,
            transformOrigin: 'top center',
          }}
        >
          <div ref={ref} className="print:transform-none">
            <TemplateComponent data={resume} />
          </div>
        </div>
      </div>
    );
  }
);

ResumePreview.displayName = 'ResumePreview';
