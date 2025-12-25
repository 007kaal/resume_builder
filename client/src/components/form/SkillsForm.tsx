import { useState } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { FormSection } from './FormSection';
import { FormField } from './FormField';
import { Input, Button, Card } from '@/components/ui';
import { createDefaultSkillCategory } from '@/utils/defaults';

export function SkillsForm() {
  const resume = useResumeStore((state) => state.resume);
  const addSkillCategory = useResumeStore((state) => state.addSkillCategory);
  const updateSkillCategory = useResumeStore((state) => state.updateSkillCategory);
  const removeSkillCategory = useResumeStore((state) => state.removeSkillCategory);

  const [newSkill, setNewSkill] = useState<Record<string, string>>({});

  if (!resume) return null;

  const { skillCategories } = resume;

  const handleAddCategory = () => {
    addSkillCategory(createDefaultSkillCategory());
  };

  const handleAddSkill = (categoryId: string) => {
    const skillValue = newSkill[categoryId]?.trim();
    if (!skillValue) return;

    const category = skillCategories.find((c) => c.id === categoryId);
    if (!category) return;

    updateSkillCategory(categoryId, {
      skills: [...category.skills, skillValue],
    });
    setNewSkill((prev) => ({ ...prev, [categoryId]: '' }));
  };

  const handleRemoveSkill = (categoryId: string, skillIndex: number) => {
    const category = skillCategories.find((c) => c.id === categoryId);
    if (!category) return;

    updateSkillCategory(categoryId, {
      skills: category.skills.filter((_, i) => i !== skillIndex),
    });
  };

  const handleKeyPress = (categoryId: string, e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill(categoryId);
    }
  };

  return (
    <FormSection
      title="Skills"
      action={
        <Button variant="outline" size="sm" onClick={handleAddCategory}>
          + Add Category
        </Button>
      }
    >
      {skillCategories.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p className="mb-4">No skill categories added yet.</p>
          <Button variant="primary" size="sm" onClick={handleAddCategory}>
            Add Skill Category
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {skillCategories.map((category, index) => (
            <Card key={category.id} className="p-4">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-slate-700">Category {index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSkillCategory(category.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Remove
                </Button>
              </div>

              <div className="space-y-4">
                <FormField label="Category Name" required>
                  <Input
                    value={category.name}
                    onChange={(e) => updateSkillCategory(category.id, { name: e.target.value })}
                    placeholder="e.g., Programming Languages, Frameworks"
                  />
                </FormField>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Skills</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {category.skills.map((skill, skillIndex) => (
                      <span
                        key={skillIndex}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-800 text-sm rounded-full"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(category.id, skillIndex)}
                          className="text-indigo-600 hover:text-indigo-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={newSkill[category.id] || ''}
                      onChange={(e) => setNewSkill((prev) => ({ ...prev, [category.id]: e.target.value }))}
                      onKeyDown={(e) => handleKeyPress(category.id, e)}
                      placeholder="Type a skill and press Enter"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddSkill(category.id)}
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
