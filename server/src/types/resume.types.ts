export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn?: string;
  website?: string;
  summary: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrentRole: boolean;
  description: string;
  highlights: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string | null;
  gpa?: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  skills: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface ResumeData {
  id: string;
  selectedTemplate: string;
  personalInfo: PersonalInfo;
  experiences: Experience[];
  education: Education[];
  skillCategories: SkillCategory[];
  projects: Project[];
}

// Database row types (snake_case)
export interface PersonalInfoRow {
  id: string;
  resume_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string | null;
  website: string | null;
  summary: string;
}

export interface ExperienceRow {
  id: string;
  resume_id: string;
  company: string;
  position: string;
  location: string;
  start_date: string;
  end_date: string | null;
  is_current_role: number;
  description: string;
  highlights: string;
  sort_order: number;
}

export interface EducationRow {
  id: string;
  resume_id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date: string | null;
  gpa: string | null;
  sort_order: number;
}

export interface SkillCategoryRow {
  id: string;
  resume_id: string;
  name: string;
  skills: string;
  sort_order: number;
}

export interface ProjectRow {
  id: string;
  resume_id: string;
  name: string;
  description: string;
  technologies: string;
  url: string | null;
  sort_order: number;
}

export interface ResumeRow {
  id: string;
  selected_template: string;
  created_at: string;
  updated_at: string;
}
