import type { ResumeData, PersonalInfo, Experience, Education, SkillCategory, Project } from '@/types/resume.types';
import { v4 as uuidv4 } from 'uuid';

export const defaultPersonalInfo: PersonalInfo = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  linkedIn: '',
  website: '',
  summary: '',
};

export const createDefaultExperience = (): Experience => ({
  id: uuidv4(),
  company: '',
  position: '',
  location: '',
  startDate: '',
  endDate: null,
  isCurrentRole: false,
  description: '',
  highlights: [],
});

export const createDefaultEducation = (): Education => ({
  id: uuidv4(),
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: null,
  gpa: '',
});

export const createDefaultSkillCategory = (): SkillCategory => ({
  id: uuidv4(),
  name: '',
  skills: [],
});

export const createDefaultProject = (): Project => ({
  id: uuidv4(),
  name: '',
  description: '',
  technologies: [],
  url: '',
});

export const defaultResumeData: Omit<ResumeData, 'id'> = {
  selectedTemplate: 'modern',
  personalInfo: defaultPersonalInfo,
  experiences: [],
  education: [],
  skillCategories: [],
  projects: [],
};
