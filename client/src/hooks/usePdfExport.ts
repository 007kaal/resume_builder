import { useRef, useCallback } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useUIStore } from '@/store/uiStore';
import { useResumeStore } from '@/store/resumeStore';

export function usePdfExport() {
  const componentRef = useRef<HTMLDivElement>(null);
  const setIsExporting = useUIStore((state) => state.setIsExporting);
  const resume = useResumeStore((state) => state.resume);

  const documentTitle = resume?.personalInfo.firstName && resume?.personalInfo.lastName
    ? `${resume.personalInfo.firstName}_${resume.personalInfo.lastName}_Resume`
    : 'Resume';

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle,
    onBeforePrint: async () => {
      setIsExporting(true);
    },
    onAfterPrint: () => {
      setIsExporting(false);
    },
    pageStyle: `
      @page {
        size: A4;
        margin: 0;
      }
      @media print {
        html, body {
          height: 100%;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden;
        }
      }
    `,
  });

  const exportToPdf = useCallback(() => {
    handlePrint();
  }, [handlePrint]);

  return {
    componentRef,
    exportToPdf,
  };
}
