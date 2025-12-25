import { create } from 'zustand';
import type { ResumeData, PersonalInfo, Experience, Education, SkillCategory, Project, TemplateId } from '@/types/resume.types';

interface ResumeState {
  resume: ResumeData | null;
  isLoading: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  error: string | null;
}

interface ResumeActions {
  setResume: (resume: ResumeData) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  setExperiences: (experiences: Experience[]) => void;
  addExperience: (experience: Experience) => void;
  updateExperience: (id: string, experience: Partial<Experience>) => void;
  removeExperience: (id: string) => void;
  setEducation: (education: Education[]) => void;
  addEducation: (education: Education) => void;
  updateEducation: (id: string, education: Partial<Education>) => void;
  removeEducation: (id: string) => void;
  setSkillCategories: (categories: SkillCategory[]) => void;
  addSkillCategory: (category: SkillCategory) => void;
  updateSkillCategory: (id: string, category: Partial<SkillCategory>) => void;
  removeSkillCategory: (id: string) => void;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  removeProject: (id: string) => void;
  setTemplate: (template: TemplateId) => void;
  setLoading: (isLoading: boolean) => void;
  setSaving: (isSaving: boolean) => void;
  setLastSaved: (date: Date | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

type ResumeStore = ResumeState & ResumeActions;

export const useResumeStore = create<ResumeStore>((set) => ({
  resume: null,
  isLoading: false,
  isSaving: false,
  lastSaved: null,
  error: null,

  setResume: (resume) => set({ resume, error: null }),

  updatePersonalInfo: (info) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          personalInfo: { ...state.resume.personalInfo, ...info },
        },
      };
    }),

  setExperiences: (experiences) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: { ...state.resume, experiences },
      };
    }),

  addExperience: (experience) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          experiences: [...state.resume.experiences, experience],
        },
      };
    }),

  updateExperience: (id, experience) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          experiences: state.resume.experiences.map((exp) =>
            exp.id === id ? { ...exp, ...experience } : exp
          ),
        },
      };
    }),

  removeExperience: (id) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          experiences: state.resume.experiences.filter((exp) => exp.id !== id),
        },
      };
    }),

  setEducation: (education) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: { ...state.resume, education },
      };
    }),

  addEducation: (education) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          education: [...state.resume.education, education],
        },
      };
    }),

  updateEducation: (id, education) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          education: state.resume.education.map((edu) =>
            edu.id === id ? { ...edu, ...education } : edu
          ),
        },
      };
    }),

  removeEducation: (id) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          education: state.resume.education.filter((edu) => edu.id !== id),
        },
      };
    }),

  setSkillCategories: (skillCategories) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: { ...state.resume, skillCategories },
      };
    }),

  addSkillCategory: (category) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          skillCategories: [...state.resume.skillCategories, category],
        },
      };
    }),

  updateSkillCategory: (id, category) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          skillCategories: state.resume.skillCategories.map((cat) =>
            cat.id === id ? { ...cat, ...category } : cat
          ),
        },
      };
    }),

  removeSkillCategory: (id) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          skillCategories: state.resume.skillCategories.filter((cat) => cat.id !== id),
        },
      };
    }),

  setProjects: (projects) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: { ...state.resume, projects },
      };
    }),

  addProject: (project) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          projects: [...state.resume.projects, project],
        },
      };
    }),

  updateProject: (id, project) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          projects: state.resume.projects.map((proj) =>
            proj.id === id ? { ...proj, ...project } : proj
          ),
        },
      };
    }),

  removeProject: (id) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: {
          ...state.resume,
          projects: state.resume.projects.filter((proj) => proj.id !== id),
        },
      };
    }),

  setTemplate: (template) =>
    set((state) => {
      if (!state.resume) return state;
      return {
        resume: { ...state.resume, selectedTemplate: template },
      };
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setSaving: (isSaving) => set({ isSaving }),
  setLastSaved: (lastSaved) => set({ lastSaved }),
  setError: (error) => set({ error }),
  reset: () => set({ resume: null, isLoading: false, isSaving: false, lastSaved: null, error: null }),
}));
