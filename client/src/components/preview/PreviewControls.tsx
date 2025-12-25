import { useRef } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { useUIStore } from '@/store/uiStore';
import { templateConfigs } from '@/templates';
import { Button, Select } from '@/components/ui';
import { exportResumeAsJson, importResumeFromJson } from '@/api/resumeApi';
import type { TemplateId, ResumeData } from '@/types/resume.types';

interface PreviewControlsProps {
  onExport: () => void;
}

export function PreviewControls({ onExport }: PreviewControlsProps) {
  const resume = useResumeStore((state) => state.resume);
  const setTemplate = useResumeStore((state) => state.setTemplate);
  const setResume = useResumeStore((state) => state.setResume);
  const previewZoom = useUIStore((state) => state.previewZoom);
  const setPreviewZoom = useUIStore((state) => state.setPreviewZoom);
  const isExporting = useUIStore((state) => state.isExporting);
  const isSaving = useResumeStore((state) => state.isSaving);
  const lastSaved = useResumeStore((state) => state.lastSaved);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const templateOptions = templateConfigs.map((t) => ({
    value: t.id,
    label: t.name,
  }));

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTemplate(e.target.value as TemplateId);
  };

  const formatLastSaved = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleExportJson = async () => {
    if (!resume) return;
    try {
      const data = await exportResumeAsJson(resume.id);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const fileName = resume.personalInfo.firstName && resume.personalInfo.lastName
        ? `${resume.personalInfo.firstName}_${resume.personalInfo.lastName}_Resume.json`
        : 'Resume.json';
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export JSON:', error);
    }
  };

  const handleImportJson = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text) as Omit<ResumeData, 'id'>;
      const newResume = await importResumeFromJson(data);
      setResume(newResume);
    } catch (error) {
      console.error('Failed to import JSON:', error);
      alert('Failed to import resume. Please ensure the file is valid JSON.');
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-white border-b border-slate-200">
      {/* Template Selector */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-slate-700">Template:</label>
        <Select
          value={resume?.selectedTemplate || 'modern'}
          onChange={handleTemplateChange}
          options={templateOptions}
          className="w-36"
        />
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setPreviewZoom(previewZoom - 10)}
          disabled={previewZoom <= 30}
        >
          −
        </Button>
        <span className="text-sm text-slate-600 w-12 text-center">{previewZoom}%</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setPreviewZoom(previewZoom + 10)}
          disabled={previewZoom >= 150}
        >
          +
        </Button>
      </div>

      {/* Save Status & Export */}
      <div className="flex items-center gap-4">
        {isSaving ? (
          <span className="text-xs text-slate-500">Saving...</span>
        ) : lastSaved ? (
          <span className="text-xs text-slate-500">Saved at {formatLastSaved(lastSaved)}</span>
        ) : null}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleImportJson}
        >
          Import JSON
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleExportJson}
          disabled={!resume}
        >
          Export JSON
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={onExport}
          disabled={isExporting || !resume}
        >
          {isExporting ? 'Exporting...' : 'Export PDF'}
        </Button>
      </div>
    </div>
  );
}
