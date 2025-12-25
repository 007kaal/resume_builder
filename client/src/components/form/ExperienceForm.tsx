import { useResumeStore } from '@/store/resumeStore';
import { FormSection } from './FormSection';
import { FormField } from './FormField';
import { Input, TextArea, Button, Card } from '@/components/ui';
import { createDefaultExperience } from '@/utils/defaults';

export function ExperienceForm() {
  const resume = useResumeStore((state) => state.resume);
  const addExperience = useResumeStore((state) => state.addExperience);
  const updateExperience = useResumeStore((state) => state.updateExperience);
  const removeExperience = useResumeStore((state) => state.removeExperience);

  if (!resume) return null;

  const { experiences } = resume;

  const handleAddExperience = () => {
    addExperience(createDefaultExperience());
  };

  const handleHighlightChange = (expId: string, index: number, value: string) => {
    const exp = experiences.find((e) => e.id === expId);
    if (!exp) return;
    const newHighlights = [...exp.highlights];
    newHighlights[index] = value;
    updateExperience(expId, { highlights: newHighlights });
  };

  const handleAddHighlight = (expId: string) => {
    const exp = experiences.find((e) => e.id === expId);
    if (!exp) return;
    updateExperience(expId, { highlights: [...exp.highlights, ''] });
  };

  const handleRemoveHighlight = (expId: string, index: number) => {
    const exp = experiences.find((e) => e.id === expId);
    if (!exp) return;
    const newHighlights = exp.highlights.filter((_, i) => i !== index);
    updateExperience(expId, { highlights: newHighlights });
  };

  return (
    <FormSection
      title="Work Experience"
      action={
        <Button variant="outline" size="sm" onClick={handleAddExperience}>
          + Add
        </Button>
      }
    >
      {experiences.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p className="mb-4">No work experience added yet.</p>
          <Button variant="primary" size="sm" onClick={handleAddExperience}>
            Add Experience
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp, index) => (
            <Card key={exp.id} className="p-4">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-slate-700">Experience {index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeExperience(exp.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Remove
                </Button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Company" required>
                    <Input
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                      placeholder="Company Name"
                    />
                  </FormField>
                  <FormField label="Position" required>
                    <Input
                      value={exp.position}
                      onChange={(e) => updateExperience(exp.id, { position: e.target.value })}
                      placeholder="Job Title"
                    />
                  </FormField>
                </div>

                <FormField label="Location">
                  <Input
                    value={exp.location}
                    onChange={(e) => updateExperience(exp.id, { location: e.target.value })}
                    placeholder="City, State"
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Start Date" required>
                    <Input
                      type="month"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                    />
                  </FormField>
                  <FormField label="End Date">
                    <Input
                      type="month"
                      value={exp.endDate || ''}
                      onChange={(e) => updateExperience(exp.id, { endDate: e.target.value || null })}
                      disabled={exp.isCurrentRole}
                    />
                  </FormField>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`current-${exp.id}`}
                    checked={exp.isCurrentRole}
                    onChange={(e) => updateExperience(exp.id, {
                      isCurrentRole: e.target.checked,
                      endDate: e.target.checked ? null : exp.endDate
                    })}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor={`current-${exp.id}`} className="text-sm text-slate-600">
                    I currently work here
                  </label>
                </div>

                <FormField label="Description">
                  <TextArea
                    value={exp.description}
                    onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                    placeholder="Describe your responsibilities..."
                    rows={3}
                  />
                </FormField>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-700">Key Achievements</label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddHighlight(exp.id)}
                    >
                      + Add
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {exp.highlights.map((highlight, hIndex) => (
                      <div key={hIndex} className="flex gap-2">
                        <Input
                          value={highlight}
                          onChange={(e) => handleHighlightChange(exp.id, hIndex, e.target.value)}
                          placeholder="Achieved X by doing Y..."
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveHighlight(exp.id, hIndex)}
                          className="text-red-600 hover:text-red-700 shrink-0"
                        >
                          x
                        </Button>
                      </div>
                    ))}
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
