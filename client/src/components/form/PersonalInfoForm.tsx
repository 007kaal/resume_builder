import { useResumeStore } from '@/store/resumeStore';
import { FormSection } from './FormSection';
import { FormField } from './FormField';
import { Input, TextArea } from '@/components/ui';

export function PersonalInfoForm() {
  const resume = useResumeStore((state) => state.resume);
  const updatePersonalInfo = useResumeStore((state) => state.updatePersonalInfo);

  if (!resume) return null;

  const { personalInfo } = resume;

  return (
    <FormSection title="Personal Information" defaultOpen>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="First Name" required>
          <Input
            value={personalInfo.firstName}
            onChange={(e) => updatePersonalInfo({ firstName: e.target.value })}
            placeholder="John"
          />
        </FormField>
        <FormField label="Last Name" required>
          <Input
            value={personalInfo.lastName}
            onChange={(e) => updatePersonalInfo({ lastName: e.target.value })}
            placeholder="Doe"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Email" required>
          <Input
            type="email"
            value={personalInfo.email}
            onChange={(e) => updatePersonalInfo({ email: e.target.value })}
            placeholder="john@example.com"
          />
        </FormField>
        <FormField label="Phone" required>
          <Input
            value={personalInfo.phone}
            onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
            placeholder="+1 (555) 123-4567"
          />
        </FormField>
      </div>

      <FormField label="Location" required>
        <Input
          value={personalInfo.location}
          onChange={(e) => updatePersonalInfo({ location: e.target.value })}
          placeholder="San Francisco, CA"
        />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="LinkedIn">
          <Input
            value={personalInfo.linkedIn || ''}
            onChange={(e) => updatePersonalInfo({ linkedIn: e.target.value })}
            placeholder="linkedin.com/in/johndoe"
          />
        </FormField>
        <FormField label="Website">
          <Input
            value={personalInfo.website || ''}
            onChange={(e) => updatePersonalInfo({ website: e.target.value })}
            placeholder="johndoe.com"
          />
        </FormField>
      </div>

      <FormField label="Professional Summary">
        <TextArea
          value={personalInfo.summary}
          onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
          placeholder="Brief summary of your professional background and key achievements..."
          rows={4}
        />
      </FormField>
    </FormSection>
  );
}
