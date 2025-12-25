import type { ResumeData } from '@/types/resume.types';

interface ClassicTemplateProps {
  data: ResumeData;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Present';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function ClassicTemplate({ data }: ClassicTemplateProps) {
  const { personalInfo, experiences, education, skillCategories, projects } = data;

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white p-10 shadow-lg print:shadow-none font-serif">
      {/* Header */}
      <header className="text-center border-b-2 border-slate-800 pb-4 mb-6">
        <h1 className="text-3xl font-bold text-slate-900 tracking-wide">
          {personalInfo.firstName} {personalInfo.lastName}
        </h1>
        <div className="flex justify-center flex-wrap gap-4 mt-3 text-sm text-slate-600">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>•</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>•</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
        <div className="flex justify-center flex-wrap gap-4 mt-1 text-sm text-slate-500">
          {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>•</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      {/* Summary */}
      {personalInfo.summary && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1 mb-3">
            Professional Summary
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {experiences.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1 mb-3">
            Professional Experience
          </h2>
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className="font-bold text-slate-800">{exp.position}</h3>
                  <span className="text-sm text-slate-600 italic">
                    {formatDate(exp.startDate)} – {exp.isCurrentRole ? 'Present' : formatDate(exp.endDate)}
                  </span>
                </div>
                <p className="text-sm text-slate-700 italic">
                  {exp.company}{exp.location && `, ${exp.location}`}
                </p>
                {exp.description && (
                  <p className="text-sm text-slate-600 mt-2">{exp.description}</p>
                )}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc ml-5 mt-2 text-sm text-slate-600 space-y-1">
                    {exp.highlights.filter(h => h.trim()).map((highlight, i) => (
                      <li key={i}>{highlight}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1 mb-3">
            Education
          </h2>
          <div className="space-y-3">
            {education.map((edu) => (
              <div key={edu.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className="font-bold text-slate-800">
                    {edu.degree} in {edu.fieldOfStudy}
                  </h3>
                  <span className="text-sm text-slate-600 italic">
                    {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                  </span>
                </div>
                <p className="text-sm text-slate-700 italic">{edu.institution}</p>
                {edu.gpa && (
                  <p className="text-sm text-slate-600">GPA: {edu.gpa}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skillCategories.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1 mb-3">
            Skills
          </h2>
          <div className="space-y-2">
            {skillCategories.map((category) => (
              <div key={category.id} className="text-sm">
                <span className="font-semibold text-slate-800">{category.name}: </span>
                <span className="text-slate-600">{category.skills.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1 mb-3">
            Projects
          </h2>
          <div className="space-y-3">
            {projects.map((project) => (
              <div key={project.id}>
                <div className="flex items-baseline gap-2">
                  <h3 className="font-bold text-slate-800">{project.name}</h3>
                  {project.url && (
                    <span className="text-sm text-slate-500 italic">({project.url})</span>
                  )}
                </div>
                {project.description && (
                  <p className="text-sm text-slate-600 mt-1">{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <p className="text-sm text-slate-500 mt-1 italic">
                    Technologies: {project.technologies.join(', ')}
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
