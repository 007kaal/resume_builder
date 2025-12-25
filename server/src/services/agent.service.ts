import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from '@langchain/core/messages';
import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import * as resumeService from './resume.service.js';
import type { ResumeData } from '../types/resume.types.js';

export type AIProvider = 'openai' | 'gemini';

// Store current provider (can be changed at runtime)
let currentProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (currentProvider) {
    return currentProvider;
  }
  const provider = process.env.AI_PROVIDER?.toLowerCase();
  if (provider === 'gemini' || provider === 'google') {
    return 'gemini';
  }
  return 'openai';
}

export function setAIProvider(provider: AIProvider): void {
  currentProvider = provider;
}

export function getAvailableProviders(): { provider: AIProvider; available: boolean; model: string }[] {
  return [
    {
      provider: 'openai',
      available: !!process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    },
    {
      provider: 'gemini',
      available: !!(process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY),
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    },
  ];
}

function createModel(tools: DynamicStructuredTool[], provider?: AIProvider) {
  const selectedProvider = provider || getAIProvider();

  if (selectedProvider === 'gemini') {
    const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_API_KEY or GEMINI_API_KEY environment variable is not set');
    }
    return new ChatGoogleGenerativeAI({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite',
      temperature: 0.7,
      apiKey,
    }).bindTools(tools);
  }

  // Default to OpenAI
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is not set');
  }
  return new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: 0.7,
    openAIApiKey: apiKey,
  }).bindTools(tools);
}

// Store conversation history per resume
const conversationHistory: Map<string, (HumanMessage | AIMessage | ToolMessage)[]> = new Map();

// Create tools as a function to get fresh instances
function createTools() {
  const updatePersonalInfoTool = new DynamicStructuredTool({
    name: 'update_personal_info',
    description: 'Update personal information fields like name, email, phone, location, LinkedIn, website, or summary',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume to update'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      email: z.string().optional().describe('Email address'),
      phone: z.string().optional().describe('Phone number'),
      location: z.string().optional().describe('Location/address'),
      linkedIn: z.string().optional().describe('LinkedIn profile URL'),
      website: z.string().optional().describe('Personal website URL'),
      summary: z.string().optional().describe('Professional summary'),
    }),
    func: async ({ resumeId, firstName, lastName, email, phone, location, linkedIn, website, summary }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });

      const updatedPersonalInfo = {
        firstName: firstName ?? resume.personalInfo.firstName,
        lastName: lastName ?? resume.personalInfo.lastName,
        email: email ?? resume.personalInfo.email,
        phone: phone ?? resume.personalInfo.phone,
        location: location ?? resume.personalInfo.location,
        linkedIn: linkedIn ?? resume.personalInfo.linkedIn,
        website: website ?? resume.personalInfo.website,
        summary: summary ?? resume.personalInfo.summary,
      };

      const updated = resumeService.updateResume(resumeId, {
        ...resume,
        personalInfo: updatedPersonalInfo,
      });

      return JSON.stringify({ success: true, personalInfo: updated?.personalInfo });
    },
  });

  const addExperienceTool = new DynamicStructuredTool({
    name: 'add_experience',
    description: 'Add a new work experience entry to the resume',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      company: z.string().describe('Company name'),
      position: z.string().describe('Job title/position'),
      location: z.string().optional().describe('Job location'),
      startDate: z.string().describe('Start date (e.g., "2020-01" or "January 2020")'),
      endDate: z.string().optional().describe('End date (leave empty if current role)'),
      isCurrentRole: z.boolean().optional().describe('Whether this is the current role'),
      description: z.string().optional().describe('Job description'),
      highlights: z.array(z.string()).optional().describe('List of achievements/highlights'),
    }),
    func: async ({ resumeId, company, position, location, startDate, endDate, isCurrentRole, description, highlights }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });

      const newExperience = {
        id: crypto.randomUUID(),
        company,
        position,
        location: location || '',
        startDate,
        endDate: isCurrentRole ? null : (endDate || null),
        isCurrentRole: isCurrentRole || false,
        description: description || '',
        highlights: highlights || [],
      };

      const updated = resumeService.updateResume(resumeId, {
        ...resume,
        experiences: [...resume.experiences, newExperience],
      });

      return JSON.stringify({ success: true, experience: newExperience, totalExperiences: updated?.experiences.length });
    },
  });

  const updateExperienceTool = new DynamicStructuredTool({
    name: 'update_experience',
    description: 'Update an existing work experience entry by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      experienceIndex: z.number().describe('Index of the experience to update (0-based)'),
      company: z.string().optional().describe('Company name'),
      position: z.string().optional().describe('Job title/position'),
      location: z.string().optional().describe('Job location'),
      startDate: z.string().optional().describe('Start date'),
      endDate: z.string().optional().describe('End date'),
      isCurrentRole: z.boolean().optional().describe('Whether this is the current role'),
      description: z.string().optional().describe('Job description'),
      highlights: z.array(z.string()).optional().describe('List of achievements/highlights'),
    }),
    func: async ({ resumeId, experienceIndex, company, position, location, startDate, endDate, isCurrentRole, description, highlights }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (experienceIndex < 0 || experienceIndex >= resume.experiences.length) {
        return JSON.stringify({ error: 'Invalid experience index' });
      }

      const existing = resume.experiences[experienceIndex];
      const updatedExperience = {
        ...existing,
        company: company ?? existing.company,
        position: position ?? existing.position,
        location: location ?? existing.location,
        startDate: startDate ?? existing.startDate,
        endDate: isCurrentRole ? null : (endDate ?? existing.endDate),
        isCurrentRole: isCurrentRole ?? existing.isCurrentRole,
        description: description ?? existing.description,
        highlights: highlights ?? existing.highlights,
      };

      const experiences = [...resume.experiences];
      experiences[experienceIndex] = updatedExperience;

      resumeService.updateResume(resumeId, { ...resume, experiences });
      return JSON.stringify({ success: true, experience: updatedExperience });
    },
  });

  const removeExperienceTool = new DynamicStructuredTool({
    name: 'remove_experience',
    description: 'Remove a work experience entry by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      experienceIndex: z.number().describe('Index of the experience to remove (0-based)'),
    }),
    func: async ({ resumeId, experienceIndex }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (experienceIndex < 0 || experienceIndex >= resume.experiences.length) {
        return JSON.stringify({ error: 'Invalid experience index' });
      }

      const removed = resume.experiences[experienceIndex];
      const experiences = resume.experiences.filter((_, i) => i !== experienceIndex);
      resumeService.updateResume(resumeId, { ...resume, experiences });

      return JSON.stringify({ success: true, removed: removed.company + ' - ' + removed.position });
    },
  });

  const addEducationTool = new DynamicStructuredTool({
    name: 'add_education',
    description: 'Add a new education entry to the resume',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      institution: z.string().describe('School/university name'),
      degree: z.string().describe('Degree type (e.g., "Bachelor of Science")'),
      fieldOfStudy: z.string().describe('Field of study/major'),
      startDate: z.string().describe('Start date'),
      endDate: z.string().optional().describe('End date/graduation date'),
      gpa: z.string().optional().describe('GPA'),
    }),
    func: async ({ resumeId, institution, degree, fieldOfStudy, startDate, endDate, gpa }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });

      const newEducation = {
        id: crypto.randomUUID(),
        institution,
        degree,
        fieldOfStudy,
        startDate,
        endDate: endDate || null,
        gpa: gpa || undefined,
      };

      const updated = resumeService.updateResume(resumeId, {
        ...resume,
        education: [...resume.education, newEducation],
      });

      return JSON.stringify({ success: true, education: newEducation, totalEducation: updated?.education.length });
    },
  });

  const updateEducationTool = new DynamicStructuredTool({
    name: 'update_education',
    description: 'Update an existing education entry by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      educationIndex: z.number().describe('Index of the education to update (0-based)'),
      institution: z.string().optional().describe('School/university name'),
      degree: z.string().optional().describe('Degree type'),
      fieldOfStudy: z.string().optional().describe('Field of study/major'),
      startDate: z.string().optional().describe('Start date'),
      endDate: z.string().optional().describe('End date'),
      gpa: z.string().optional().describe('GPA'),
    }),
    func: async ({ resumeId, educationIndex, institution, degree, fieldOfStudy, startDate, endDate, gpa }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (educationIndex < 0 || educationIndex >= resume.education.length) {
        return JSON.stringify({ error: 'Invalid education index' });
      }

      const existing = resume.education[educationIndex];
      const updatedEducation = {
        ...existing,
        institution: institution ?? existing.institution,
        degree: degree ?? existing.degree,
        fieldOfStudy: fieldOfStudy ?? existing.fieldOfStudy,
        startDate: startDate ?? existing.startDate,
        endDate: endDate ?? existing.endDate,
        gpa: gpa ?? existing.gpa,
      };

      const education = [...resume.education];
      education[educationIndex] = updatedEducation;

      resumeService.updateResume(resumeId, { ...resume, education });
      return JSON.stringify({ success: true, education: updatedEducation });
    },
  });

  const removeEducationTool = new DynamicStructuredTool({
    name: 'remove_education',
    description: 'Remove an education entry by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      educationIndex: z.number().describe('Index of the education to remove (0-based)'),
    }),
    func: async ({ resumeId, educationIndex }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (educationIndex < 0 || educationIndex >= resume.education.length) {
        return JSON.stringify({ error: 'Invalid education index' });
      }

      const removed = resume.education[educationIndex];
      const education = resume.education.filter((_, i) => i !== educationIndex);
      resumeService.updateResume(resumeId, { ...resume, education });

      return JSON.stringify({ success: true, removed: removed.institution + ' - ' + removed.degree });
    },
  });

  const addSkillCategoryTool = new DynamicStructuredTool({
    name: 'add_skill_category',
    description: 'Add a new skill category with skills to the resume',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      name: z.string().describe('Category name (e.g., "Programming Languages", "Frameworks")'),
      skills: z.array(z.string()).describe('List of skills in this category'),
    }),
    func: async ({ resumeId, name, skills }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });

      const newCategory = {
        id: crypto.randomUUID(),
        name,
        skills,
      };

      const updated = resumeService.updateResume(resumeId, {
        ...resume,
        skillCategories: [...resume.skillCategories, newCategory],
      });

      return JSON.stringify({ success: true, skillCategory: newCategory, totalCategories: updated?.skillCategories.length });
    },
  });

  const updateSkillCategoryTool = new DynamicStructuredTool({
    name: 'update_skill_category',
    description: 'Update an existing skill category by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      categoryIndex: z.number().describe('Index of the category to update (0-based)'),
      name: z.string().optional().describe('Category name'),
      skills: z.array(z.string()).optional().describe('List of skills'),
    }),
    func: async ({ resumeId, categoryIndex, name, skills }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (categoryIndex < 0 || categoryIndex >= resume.skillCategories.length) {
        return JSON.stringify({ error: 'Invalid category index' });
      }

      const existing = resume.skillCategories[categoryIndex];
      const updatedCategory = {
        ...existing,
        name: name ?? existing.name,
        skills: skills ?? existing.skills,
      };

      const skillCategories = [...resume.skillCategories];
      skillCategories[categoryIndex] = updatedCategory;

      resumeService.updateResume(resumeId, { ...resume, skillCategories });
      return JSON.stringify({ success: true, skillCategory: updatedCategory });
    },
  });

  const removeSkillCategoryTool = new DynamicStructuredTool({
    name: 'remove_skill_category',
    description: 'Remove a skill category by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      categoryIndex: z.number().describe('Index of the category to remove (0-based)'),
    }),
    func: async ({ resumeId, categoryIndex }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (categoryIndex < 0 || categoryIndex >= resume.skillCategories.length) {
        return JSON.stringify({ error: 'Invalid category index' });
      }

      const removed = resume.skillCategories[categoryIndex];
      const skillCategories = resume.skillCategories.filter((_, i) => i !== categoryIndex);
      resumeService.updateResume(resumeId, { ...resume, skillCategories });

      return JSON.stringify({ success: true, removed: removed.name });
    },
  });

  const addProjectTool = new DynamicStructuredTool({
    name: 'add_project',
    description: 'Add a new project to the resume',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      name: z.string().describe('Project name'),
      description: z.string().describe('Project description'),
      technologies: z.array(z.string()).optional().describe('Technologies used'),
      url: z.string().optional().describe('Project URL'),
    }),
    func: async ({ resumeId, name, description, technologies, url }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });

      const newProject = {
        id: crypto.randomUUID(),
        name,
        description,
        technologies: technologies || [],
        url: url || undefined,
      };

      const updated = resumeService.updateResume(resumeId, {
        ...resume,
        projects: [...resume.projects, newProject],
      });

      return JSON.stringify({ success: true, project: newProject, totalProjects: updated?.projects.length });
    },
  });

  const updateProjectTool = new DynamicStructuredTool({
    name: 'update_project',
    description: 'Update an existing project by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      projectIndex: z.number().describe('Index of the project to update (0-based)'),
      name: z.string().optional().describe('Project name'),
      description: z.string().optional().describe('Project description'),
      technologies: z.array(z.string()).optional().describe('Technologies used'),
      url: z.string().optional().describe('Project URL'),
    }),
    func: async ({ resumeId, projectIndex, name, description, technologies, url }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (projectIndex < 0 || projectIndex >= resume.projects.length) {
        return JSON.stringify({ error: 'Invalid project index' });
      }

      const existing = resume.projects[projectIndex];
      const updatedProject = {
        ...existing,
        name: name ?? existing.name,
        description: description ?? existing.description,
        technologies: technologies ?? existing.technologies,
        url: url ?? existing.url,
      };

      const projects = [...resume.projects];
      projects[projectIndex] = updatedProject;

      resumeService.updateResume(resumeId, { ...resume, projects });
      return JSON.stringify({ success: true, project: updatedProject });
    },
  });

  const removeProjectTool = new DynamicStructuredTool({
    name: 'remove_project',
    description: 'Remove a project by index (0-based)',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
      projectIndex: z.number().describe('Index of the project to remove (0-based)'),
    }),
    func: async ({ resumeId, projectIndex }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      if (projectIndex < 0 || projectIndex >= resume.projects.length) {
        return JSON.stringify({ error: 'Invalid project index' });
      }

      const removed = resume.projects[projectIndex];
      const projects = resume.projects.filter((_, i) => i !== projectIndex);
      resumeService.updateResume(resumeId, { ...resume, projects });

      return JSON.stringify({ success: true, removed: removed.name });
    },
  });

  const getResumeDataTool = new DynamicStructuredTool({
    name: 'get_resume_data',
    description: 'Get the current resume data to understand what information is already present',
    schema: z.object({
      resumeId: z.string().describe('The ID of the resume'),
    }),
    func: async ({ resumeId }) => {
      const resume = resumeService.getResumeById(resumeId);
      if (!resume) return JSON.stringify({ error: 'Resume not found' });
      return JSON.stringify(resume);
    },
  });

  return [
    updatePersonalInfoTool,
    addExperienceTool,
    updateExperienceTool,
    removeExperienceTool,
    addEducationTool,
    updateEducationTool,
    removeEducationTool,
    addSkillCategoryTool,
    updateSkillCategoryTool,
    removeSkillCategoryTool,
    addProjectTool,
    updateProjectTool,
    removeProjectTool,
    getResumeDataTool,
  ];
}

const systemPrompt = `You are a helpful resume assistant. You help users build and improve their resumes by updating fields based on their requests.

You have access to tools to:
- Update personal information (name, email, phone, location, LinkedIn, website, summary)
- Add, update, or remove work experiences
- Add, update, or remove education entries
- Add, update, or remove skill categories
- Add, update, or remove projects
- Get the current resume data

IMPORTANT: ALWAYS call get_resume_data FIRST before:
- Answering any questions about the current resume content
- Updating, modifying, or summarizing existing entries
- When the user asks to see, view, or describe what's in the resume
- When working with indexes (you need to see the data to know the correct index)

When a user asks you to make changes, use the appropriate tools. Always be helpful and confirm what changes you made.

If the user provides information that needs to be added to the resume, extract the relevant details and use the appropriate tool.

Be conversational and friendly. If you need clarification, ask the user.`;

export async function chat(resumeId: string, message: string, fileContext: string = ''): Promise<{ response: string; updatedResume: ResumeData | null }> {
  const tools = createTools();
  const toolsByName = new Map(tools.map(t => [t.name, t]));
  const model = createModel(tools);

  // Get or create conversation history
  if (!conversationHistory.has(resumeId)) {
    conversationHistory.set(resumeId, []);
  }
  const history = conversationHistory.get(resumeId)!;

  // Add user message to history
  history.push(new HumanMessage(message));

  // Build system prompt with file context if available
  let fullSystemPrompt = systemPrompt + `\n\nThe current resume ID is: ${resumeId}. Always use this ID when calling tools.`;
  if (fileContext) {
    fullSystemPrompt += fileContext;
  }

  // Build messages array
  const messages = [
    new SystemMessage(fullSystemPrompt),
    ...history,
  ];

  // Call the model
  let response = await model.invoke(messages);

  // Handle tool calls iteratively
  while (response.tool_calls && response.tool_calls.length > 0) {
    // Add AI message with tool calls
    history.push(new AIMessage(response));

    // Execute each tool call
    for (const toolCall of response.tool_calls) {
      const tool = toolsByName.get(toolCall.name);
      if (tool) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (tool as any).invoke(toolCall.args);
        // Add tool result as a ToolMessage
        history.push(new ToolMessage({
          content: typeof result === 'string' ? result : JSON.stringify(result),
          tool_call_id: toolCall.id || '',
        }));
      }
    }

    // Get next response
    const nextMessages = [
      new SystemMessage(fullSystemPrompt),
      ...history,
    ];
    response = await model.invoke(nextMessages);
  }

  // Add final response to history
  const responseText = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
  history.push(new AIMessage(responseText));

  // Keep only last 20 messages to prevent context overflow
  if (history.length > 20) {
    conversationHistory.set(resumeId, history.slice(-20));
  }

  // Get updated resume
  const updatedResume = resumeService.getResumeById(resumeId);

  return {
    response: responseText,
    updatedResume,
  };
}

export function clearChatHistory(resumeId: string): void {
  conversationHistory.delete(resumeId);
}
