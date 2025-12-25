import { useResumeStore } from '@/store/resumeStore';
import { FormSection } from './FormSection';
import { FormField } from './FormField';
import { Input, Button, Card } from '@/components/ui';
import { createDefaultEducation } from '@/utils/defaults';

export function EducationForm() {
  const resume = useResumeStore((state) => state.resume);
  const addEducation = useResumeStore((state) => state.addEducation);
  const updateEducation = useResumeStore((state) => state.updateEducation);
  const removeEducation = useResumeStore((state) => state.removeEducation);

  if (!resume) return null;

  const { education } = resume;

  const handleAddEducation = () => {
    addEducation(createDefaultEducation());
  };

  return (
    <FormSection
      title="Education"
      action={
        <Button variant="outline" size="sm" onClick={handleAddEducation}>
          + Add
        </Button>
      }
    >
      {education.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p className="mb-4">No education added yet.</p>
          <Button variant="primary" size="sm" onClick={handleAddEducation}>
            Add Education
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {education.map((edu, index) => (
            <Card key={edu.id} className="p-4">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-slate-700">Education {index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEducation(edu.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Remove
                </Button>
              </div>

              <div className="space-y-4">
                <FormField label="Institution" required>
                  <Input
                    value={edu.institution}
                    onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                    placeholder="University Name"
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Degree" required>
                    <Input
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                      placeholder="Bachelor of Science"
                    />
                  </FormField>
                  <FormField label="Field of Study" required>
                    <Input
                      value={edu.fieldOfStudy}
                      onChange={(e) => updateEducation(edu.id, { fieldOfStudy: e.target.value })}
                      placeholder="Computer Science"
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField label="Start Date">
                    <Input
                      type="month"
                      value={edu.startDate}
                      onChange={(e) => updateEducation(edu.id, { startDate: e.target.value })}
                    />
                  </FormField>
                  <FormField label="End Date">
                    <Input
                      type="month"
                      value={edu.endDate || ''}
                      onChange={(e) => updateEducation(edu.id, { endDate: e.target.value || null })}
                    />
                  </FormField>
                  <FormField label="GPA">
                    <Input
                      value={edu.gpa || ''}
                      onChange={(e) => updateEducation(edu.id, { gpa: e.target.value })}
                      placeholder="3.8"
                    />
                  </FormField>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </FormSection>
  );
}
