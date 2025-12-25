import type { ResumeData } from '@/types/resume.types';

interface MinimalTemplateProps {
  data: ResumeData;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Present';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function MinimalTemplate({ data }: MinimalTemplateProps) {
  const { personalInfo, experiences, education, skillCategories, projects } = data;

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white p-12 shadow-lg print:shadow-none">
      {/* Header */}
      <header className="mb-10">
        <h1 className="text-4xl font-light text-slate-900 tracking-tight">
          {personalInfo.firstName} <span className="font-medium">{personalInfo.lastName}</span>
        </h1>
        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 text-sm text-slate-500">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
        {personalInfo.summary && (
          <p className="mt-6 text-slate-600 text-sm leading-relaxed max-w-2xl">
            {personalInfo.summary}
          </p>
        )}
      </header>

      {/* Experience */}
      {experiences.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
            Experience
          </h2>
          <div className="space-y-6">
            {experiences.map((exp) => (
              <div key={exp.id} className="grid grid-cols-[140px_1fr] gap-4">
                <div className="text-sm text-slate-400">
                  <div>{formatDate(exp.startDate)}</div>
                  <div>{exp.isCurrentRole ? 'Present' : formatDate(exp.endDate)}</div>
                </div>
                <div>
                  <h3 className="font-medium text-slate-800">{exp.position}</h3>
                  <p className="text-sm text-slate-500">
                    {exp.company}{exp.location && ` · ${exp.location}`}
                  </p>
                  {exp.description && (
                    <p className="text-sm text-slate-600 mt-2">{exp.description}</p>
                  )}
                  {exp.highlights.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {exp.highlights.filter(h => h.trim()).map((highlight, i) => (
                        <li key={i} className="text-sm text-slate-600 flex gap-2">
                          <span className="text-slate-300">—</span>
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
            Education
          </h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="grid grid-cols-[140px_1fr] gap-4">
                <div className="text-sm text-slate-400">
                  <div>{formatDate(edu.startDate)}</div>
                  <div>{formatDate(edu.endDate)}</div>
                </div>
                <div>
                  <h3 className="font-medium text-slate-800">
                    {edu.degree} in {edu.fieldOfStudy}
                  </h3>
                  <p className="text-sm text-slate-500">{edu.institution}</p>
                  {edu.gpa && (
                    <p className="text-sm text-slate-400 mt-1">GPA: {edu.gpa}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skillCategories.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
            Skills
          </h2>
          <div className="space-y-3">
            {skillCategories.map((category) => (
              <div key={category.id}>
                <h3 className="text-sm font-medium text-slate-700">{category.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{category.skills.join(' · ')}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
            Projects
          </h2>
          <div className="space-y-4">
            {projects.map((project) => (
              <div key={project.id}>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-medium text-slate-800">{project.name}</h3>
                  {project.url && (
                    <span className="text-sm text-slate-400">{project.url}</span>
                  )}
                </div>
                {project.description && (
                  <p className="text-sm text-slate-600 mt-1">{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <p className="text-sm text-slate-400 mt-1">
                    {project.technologies.join(' · ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
