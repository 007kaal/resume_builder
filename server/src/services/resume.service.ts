import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import type {
  ResumeData,
  PersonalInfo,
  Experience,
  Education,
  SkillCategory,
  Project,
  ResumeRow,
  PersonalInfoRow,
  ExperienceRow,
  EducationRow,
  SkillCategoryRow,
  ProjectRow,
} from '../types/resume.types.js';

// Helper to convert row to camelCase
function rowToPersonalInfo(row: PersonalInfoRow): PersonalInfo {
  return {
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    location: row.location,
    linkedIn: row.linkedin || undefined,
    website: row.website || undefined,
    summary: row.summary,
  };
}

function rowToExperience(row: ExperienceRow): Experience {
  return {
    id: row.id,
    company: row.company,
    position: row.position,
    location: row.location,
    startDate: row.start_date,
    endDate: row.end_date,
    isCurrentRole: row.is_current_role === 1,
    description: row.description,
    highlights: JSON.parse(row.highlights || '[]'),
  };
}

function rowToEducation(row: EducationRow): Education {
  return {
    id: row.id,
    institution: row.institution,
    degree: row.degree,
    fieldOfStudy: row.field_of_study,
    startDate: row.start_date,
    endDate: row.end_date,
    gpa: row.gpa || undefined,
  };
}

function rowToSkillCategory(row: SkillCategoryRow): SkillCategory {
  return {
    id: row.id,
    name: row.name,
    skills: JSON.parse(row.skills || '[]'),
  };
}

function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    technologies: JSON.parse(row.technologies || '[]'),
    url: row.url || undefined,
  };
}

// Get all resumes (list view)
export function getAllResumes(): { id: string; name: string; updatedAt: string }[] {
  const stmt = db.prepare(`
    SELECT r.id, r.updated_at, pi.first_name, pi.last_name
    FROM resumes r
    LEFT JOIN personal_info pi ON r.id = pi.resume_id
    ORDER BY r.updated_at DESC
  `);
  const rows = stmt.all() as Array<{
    id: string;
    updated_at: string;
    first_name: string | null;
    last_name: string | null;
  }>;

  return rows.map(row => ({
    id: row.id,
    name: row.first_name && row.last_name
      ? `${row.first_name} ${row.last_name}`
      : 'Untitled Resume',
    updatedAt: row.updated_at,
  }));
}

// Get a single resume with all data
export function getResumeById(id: string): ResumeData | null {
  const resumeStmt = db.prepare('SELECT * FROM resumes WHERE id = ?');
  const resume = resumeStmt.get(id) as ResumeRow | undefined;

  if (!resume) return null;

  const personalInfoStmt = db.prepare('SELECT * FROM personal_info WHERE resume_id = ?');
  const personalInfoRow = personalInfoStmt.get(id) as PersonalInfoRow | undefined;

  const experiencesStmt = db.prepare('SELECT * FROM experiences WHERE resume_id = ? ORDER BY sort_order');
  const experienceRows = experiencesStmt.all(id) as ExperienceRow[];

  const educationStmt = db.prepare('SELECT * FROM education WHERE resume_id = ? ORDER BY sort_order');
  const educationRows = educationStmt.all(id) as EducationRow[];

  const skillsStmt = db.prepare('SELECT * FROM skill_categories WHERE resume_id = ? ORDER BY sort_order');
  const skillRows = skillsStmt.all(id) as SkillCategoryRow[];

  const projectsStmt = db.prepare('SELECT * FROM projects WHERE resume_id = ? ORDER BY sort_order');
  const projectRows = projectsStmt.all(id) as ProjectRow[];

  return {
    id: resume.id,
    selectedTemplate: resume.selected_template,
    personalInfo: personalInfoRow
      ? rowToPersonalInfo(personalInfoRow)
      : {
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          location: '',
          summary: '',
        },
    experiences: experienceRows.map(rowToExperience),
    education: educationRows.map(rowToEducation),
    skillCategories: skillRows.map(rowToSkillCategory),
    projects: projectRows.map(rowToProject),
  };
}

// Create a new resume
export function createResume(): ResumeData {
  const id = uuidv4();
  const personalInfoId = uuidv4();

  const insertResume = db.prepare(`
    INSERT INTO resumes (id, selected_template)
    VALUES (?, 'modern')
  `);

  const insertPersonalInfo = db.prepare(`
    INSERT INTO personal_info (id, resume_id, first_name, last_name, email, phone, location, summary)
    VALUES (?, ?, '', '', '', '', '', '')
  `);

  db.transaction(() => {
    insertResume.run(id);
    insertPersonalInfo.run(personalInfoId, id);
  })();

  return getResumeById(id)!;
}

// Update entire resume
export function updateResume(id: string, data: Omit<ResumeData, 'id'>): ResumeData | null {
  const existing = getResumeById(id);
  if (!existing) return null;

  const updateResumeStmt = db.prepare(`
    UPDATE resumes SET selected_template = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const upsertPersonalInfo = db.prepare(`
    INSERT INTO personal_info (id, resume_id, first_name, last_name, email, phone, location, linkedin, website, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(resume_id) DO UPDATE SET
      first_name = excluded.first_name,
      last_name = excluded.last_name,
      email = excluded.email,
      phone = excluded.phone,
      location = excluded.location,
      linkedin = excluded.linkedin,
      website = excluded.website,
      summary = excluded.summary
  `);

  const deleteExperiences = db.prepare('DELETE FROM experiences WHERE resume_id = ?');
  const insertExperience = db.prepare(`
    INSERT INTO experiences (id, resume_id, company, position, location, start_date, end_date, is_current_role, description, highlights, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const deleteEducation = db.prepare('DELETE FROM education WHERE resume_id = ?');
  const insertEducation = db.prepare(`
    INSERT INTO education (id, resume_id, institution, degree, field_of_study, start_date, end_date, gpa, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const deleteSkills = db.prepare('DELETE FROM skill_categories WHERE resume_id = ?');
  const insertSkill = db.prepare(`
    INSERT INTO skill_categories (id, resume_id, name, skills, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const deleteProjects = db.prepare('DELETE FROM projects WHERE resume_id = ?');
  const insertProject = db.prepare(`
    INSERT INTO projects (id, resume_id, name, description, technologies, url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    // Update resume
    updateResumeStmt.run(data.selectedTemplate, id);

    // Upsert personal info
    const pi = data.personalInfo;
    upsertPersonalInfo.run(
      uuidv4(),
      id,
      pi.firstName,
      pi.lastName,
      pi.email,
      pi.phone,
      pi.location,
      pi.linkedIn || null,
      pi.website || null,
      pi.summary
    );

    // Replace experiences
    deleteExperiences.run(id);
    data.experiences.forEach((exp, index) => {
      insertExperience.run(
        exp.id || uuidv4(),
        id,
        exp.company,
        exp.position,
        exp.location,
        exp.startDate,
        exp.endDate,
        exp.isCurrentRole ? 1 : 0,
        exp.description,
        JSON.stringify(exp.highlights),
        index
      );
    });

    // Replace education
    deleteEducation.run(id);
    data.education.forEach((edu, index) => {
      insertEducation.run(
        edu.id || uuidv4(),
        id,
        edu.institution,
        edu.degree,
        edu.fieldOfStudy,
        edu.startDate,
        edu.endDate,
        edu.gpa || null,
        index
      );
    });

    // Replace skills
    deleteSkills.run(id);
    data.skillCategories.forEach((cat, index) => {
      insertSkill.run(
        cat.id || uuidv4(),
        id,
        cat.name,
        JSON.stringify(cat.skills),
        index
      );
    });

    // Replace projects
    deleteProjects.run(id);
    data.projects.forEach((proj, index) => {
      insertProject.run(
        proj.id || uuidv4(),
        id,
        proj.name,
        proj.description,
        JSON.stringify(proj.technologies),
        proj.url || null,
        index
      );
    });
  })();

  return getResumeById(id);
}

// Delete a resume
export function deleteResume(id: string): boolean {
  const stmt = db.prepare('DELETE FROM resumes WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Update template only
export function updateTemplate(id: string, template: string): boolean {
  const stmt = db.prepare(`
    UPDATE resumes SET selected_template = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  const result = stmt.run(template, id);
  return result.changes > 0;
}

// Export resume as JSON (returns clean data without internal IDs)
export function exportResumeAsJson(id: string): Omit<ResumeData, 'id'> | null {
  const resume = getResumeById(id);
  if (!resume) return null;

  // Return a clean export format (without the resume ID, but keeping item IDs for structure)
  return {
    selectedTemplate: resume.selectedTemplate,
    personalInfo: resume.personalInfo,
    experiences: resume.experiences,
    education: resume.education,
    skillCategories: resume.skillCategories,
    projects: resume.projects,
  };
}

// Import resume from JSON data
export function importResumeFromJson(data: Omit<ResumeData, 'id'>): ResumeData {
  const id = uuidv4();
  const personalInfoId = uuidv4();

  const insertResume = db.prepare(`
    INSERT INTO resumes (id, selected_template)
    VALUES (?, ?)
  `);

  const insertPersonalInfo = db.prepare(`
    INSERT INTO personal_info (id, resume_id, first_name, last_name, email, phone, location, linkedin, website, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertExperience = db.prepare(`
    INSERT INTO experiences (id, resume_id, company, position, location, start_date, end_date, is_current_role, description, highlights, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertEducation = db.prepare(`
    INSERT INTO education (id, resume_id, institution, degree, field_of_study, start_date, end_date, gpa, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSkill = db.prepare(`
    INSERT INTO skill_categories (id, resume_id, name, skills, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertProject = db.prepare(`
    INSERT INTO projects (id, resume_id, name, description, technologies, url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    // Insert resume
    insertResume.run(id, data.selectedTemplate || 'modern');

    // Insert personal info
    const pi = data.personalInfo;
    insertPersonalInfo.run(
      personalInfoId,
      id,
      pi.firstName || '',
      pi.lastName || '',
      pi.email || '',
      pi.phone || '',
      pi.location || '',
      pi.linkedIn || null,
      pi.website || null,
      pi.summary || ''
    );

    // Insert experiences
    (data.experiences || []).forEach((exp, index) => {
      insertExperience.run(
        uuidv4(),
        id,
        exp.company,
        exp.position,
        exp.location,
        exp.startDate,
        exp.endDate,
        exp.isCurrentRole ? 1 : 0,
        exp.description,
        JSON.stringify(exp.highlights || []),
        index
      );
    });

    // Insert education
    (data.education || []).forEach((edu, index) => {
      insertEducation.run(
        uuidv4(),
        id,
        edu.institution,
        edu.degree,
        edu.fieldOfStudy,
        edu.startDate,
        edu.endDate,
        edu.gpa || null,
        index
      );
    });

    // Insert skills
    (data.skillCategories || []).forEach((cat, index) => {
      insertSkill.run(
        uuidv4(),
        id,
        cat.name,
        JSON.stringify(cat.skills || []),
        index
      );
    });

    // Insert projects
    (data.projects || []).forEach((proj, index) => {
      insertProject.run(
        uuidv4(),
        id,
        proj.name,
        proj.description,
        JSON.stringify(proj.technologies || []),
        proj.url || null,
        index
      );
    });
  })();

  return getResumeById(id)!;
}
