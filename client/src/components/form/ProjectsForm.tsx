import { useState } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { FormSection } from './FormSection';
import { FormField } from './FormField';
import { Input, TextArea, Button, Card } from '@/components/ui';
import { createDefaultProject } from '@/utils/defaults';

export function ProjectsForm() {
  const resume = useResumeStore((state) => state.resume);
  const addProject = useResumeStore((state) => state.addProject);
  const updateProject = useResumeStore((state) => state.updateProject);
  const removeProject = useResumeStore((state) => state.removeProject);

  const [newTech, setNewTech] = useState<Record<string, string>>({});

  if (!resume) return null;

  const { projects } = resume;

  const handleAddProject = () => {
    addProject(createDefaultProject());
  };

  const handleAddTechnology = (projectId: string) => {
    const techValue = newTech[projectId]?.trim();
    if (!techValue) return;

    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    updateProject(projectId, {
      technologies: [...project.technologies, techValue],
    });
    setNewTech((prev) => ({ ...prev, [projectId]: '' }));
  };

  const handleRemoveTechnology = (projectId: string, techIndex: number) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    updateProject(projectId, {
      technologies: project.technologies.filter((_, i) => i !== techIndex),
    });
  };

  const handleKeyPress = (projectId: string, e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTechnology(projectId);
    }
  };

  return (
    <FormSection
      title="Projects"
      action={
        <Button variant="outline" size="sm" onClick={handleAddProject}>
          + Add
        </Button>
      }
    >
      {projects.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p className="mb-4">No projects added yet.</p>
          <Button variant="primary" size="sm" onClick={handleAddProject}>
            Add Project
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project, index) => (
            <Card key={project.id} className="p-4">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-slate-700">Project {index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeProject(project.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Remove
                </Button>
              </div>

              <div className="space-y-4">
                <FormField label="Project Name" required>
                  <Input
                    value={project.name}
                    onChange={(e) => updateProject(project.id, { name: e.target.value })}
                    placeholder="Project Name"
                  />
                </FormField>

                <FormField label="Description">
                  <TextArea
                    value={project.description}
                    onChange={(e) => updateProject(project.id, { description: e.target.value })}
                    placeholder="Brief description of the project..."
                    rows={3}
                  />
                </FormField>

                <FormField label="URL">
                  <Input
                    value={project.url || ''}
                    onChange={(e) => updateProject(project.id, { url: e.target.value })}
                    placeholder="https://github.com/username/project"
                  />
                </FormField>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Technologies</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {project.technologies.map((tech, techIndex) => (
                      <span
                        key={techIndex}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => handleRemoveTechnology(project.id, techIndex)}
                          className="text-slate-500 hover:text-slate-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={newTech[project.id] || ''}
                      onChange={(e) => setNewTech((prev) => ({ ...prev, [project.id]: e.target.value }))}
                      onKeyDown={(e) => handleKeyPress(project.id, e)}
                      placeholder="Type a technology and press Enter"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddTechnology(project.id)}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </FormSection>
  );
}
