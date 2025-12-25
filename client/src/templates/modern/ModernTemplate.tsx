import type { ResumeData } from '@/types/resume.types';

interface ModernTemplateProps {
  data: ResumeData;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Present';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function ModernTemplate({ data }: ModernTemplateProps) {
  const { personalInfo, experiences, education, skillCategories, projects } = data;

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white flex shadow-lg print:shadow-none">
      {/* Sidebar */}
      <div className="w-[70mm] bg-slate-800 text-white p-6 flex flex-col gap-6">
        {/* Contact Section */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Contact
          </h3>
          <div className="space-y-2 text-sm">
            {personalInfo.email && (
              <div className="flex items-start gap-2">
                <span className="text-slate-400">📧</span>
                <span className="text-slate-200 break-all">{personalInfo.email}</span>
              </div>
            )}
            {personalInfo.phone && (
              <div className="flex items-start gap-2">
                <span className="text-slate-400">📱</span>
                <span className="text-slate-200">{personalInfo.phone}</span>
              </div>
            )}
            {personalInfo.location && (
              <div className="flex items-start gap-2">
                <span className="text-slate-400">📍</span>
                <span className="text-slate-200">{personalInfo.location}</span>
              </div>
            )}
            {personalInfo.linkedIn && (
              <div className="flex items-start gap-2">
                <span className="text-slate-400">💼</span>
                <span className="text-slate-200 break-all">{personalInfo.linkedIn}</span>
              </div>
            )}
            {personalInfo.website && (
              <div className="flex items-start gap-2">
                <span className="text-slate-400">🌐</span>
                <span className="text-slate-200 break-all">{personalInfo.website}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skills Section */}
        {skillCategories.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3">
              Skills
            </h3>
            <div className="space-y-4">
              {skillCategories.map((category) => (
                <div key={category.id}>
                  <h4 className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                    {category.name}
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {category.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-indigo-600 text-xs rounded text-white"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education Section (in sidebar for Modern) */}
        {education.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3">
              Education
            </h3>
            <div className="space-y-4">
              {education.map((edu) => (
                <div key={edu.id}>
                  <h4 className="font-medium text-white text-sm">{edu.degree}</h4>
                  <p className="text-slate-300 text-xs">{edu.fieldOfStudy}</p>
                  <p className="text-slate-400 text-xs mt-1">{edu.institution}</p>
                  <p className="text-slate-500 text-xs">
                    {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                  </p>
                  {edu.gpa && (
                    <p className="text-slate-400 text-xs">GPA: {edu.gpa}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        {/* Header */}
        <header className="mb-6 border-b border-slate-200 pb-4">
          <h1 className="text-3xl font-bold text-slate-800">
            {personalInfo.firstName} {personalInfo.lastName}
          </h1>
          {personalInfo.summary && (
            <p className="mt-3 text-slate-600 text-sm leading-relaxed">
              {personalInfo.summary}
            </p>
          )}
        </header>

        {/* Experience Section */}
        {experiences.length > 0 && (
          <section className="mb-6">
            <h2 className="text-lg font-bold text-slate-800 border-b-2 border-indigo-500 pb-1 mb-4">
              Experience
            </h2>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-slate-800">{exp.position}</h3>
                    <span className="text-xs text-slate-500 shrink-0 ml-4">
                      {formatDate(exp.startDate)} - {exp.isCurrentRole ? 'Present' : formatDate(exp.endDate)}
                    </span>
                  </div>
                  <p className="text-sm text-indigo-600 font-medium">
                    {exp.company}{exp.location && ` | ${exp.location}`}
                  </p>
                  {exp.description && (
                    <p className="text-sm text-slate-600 mt-1">{exp.description}</p>
                  )}
                  {exp.highlights.length > 0 && (
                    <ul className="list-disc list-inside text-sm text-slate-600 mt-2 space-y-1">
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

        {/* Projects Section */}
        {projects.length > 0 && (
          <section className="mb-6">
            <h2 className="text-lg font-bold text-slate-800 border-b-2 border-indigo-500 pb-1 mb-4">
              Projects
            </h2>
            <div className="space-y-4">
              {projects.map((project) => (
                <div key={project.id}>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-800">{project.name}</h3>
                    {project.url && (
                      <span className="text-xs text-indigo-600">({project.url})</span>
                    )}
                  </div>
                  {project.description && (
                    <p className="text-sm text-slate-600 mt-1">{project.description}</p>
                  )}
                  {project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {project.technologies.map((tech, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-slate-100 text-xs text-slate-600 rounded"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
