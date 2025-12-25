import type { TemplateId, TemplateConfig } from '@/types/resume.types';
import { ModernTemplate } from './modern/ModernTemplate';
import { ClassicTemplate } from './classic/ClassicTemplate';
import { MinimalTemplate } from './minimal/MinimalTemplate';

export const templateConfigs: TemplateConfig[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Two-column layout with colored sidebar',
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional single-column format',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean design with lots of whitespace',
  },
];

export const templates = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  minimal: MinimalTemplate,
};

export function getTemplate(id: TemplateId) {
  return templates[id] || templates.modern;
}

export function getTemplateConfig(id: TemplateId): TemplateConfig {
  return templateConfigs.find((t) => t.id === id) || templateConfigs[0];
}
