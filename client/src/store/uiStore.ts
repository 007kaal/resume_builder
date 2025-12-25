import { create } from 'zustand';

interface UIState {
  previewZoom: number;
  activeSection: string;
  isExporting: boolean;
  showMobilePreview: boolean;
}

interface UIActions {
  setPreviewZoom: (zoom: number) => void;
  setActiveSection: (section: string) => void;
  setIsExporting: (isExporting: boolean) => void;
  toggleMobilePreview: () => void;
  setShowMobilePreview: (show: boolean) => void;
}

type UIStore = UIState & UIActions;

export const useUIStore = create<UIStore>((set) => ({
  previewZoom: 70,
  activeSection: 'personal',
  isExporting: false,
  showMobilePreview: false,

  setPreviewZoom: (zoom) => set({ previewZoom: Math.min(150, Math.max(30, zoom)) }),
  setActiveSection: (section) => set({ activeSection: section }),
  setIsExporting: (isExporting) => set({ isExporting }),
  toggleMobilePreview: () => set((state) => ({ showMobilePreview: !state.showMobilePreview })),
  setShowMobilePreview: (show) => set({ showMobilePreview: show }),
}));
