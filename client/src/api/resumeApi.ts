import type { ResumeData } from '@/types/resume.types';

const API_BASE = '/api/resumes';

export interface ResumeListItem {
  id: string;
  name: string;
  updatedAt: string;
}

export async function fetchResumes(): Promise<ResumeListItem[]> {
  const response = await fetch(API_BASE);
  if (!response.ok) {
    throw new Error('Failed to fetch resumes');
  }
  return response.json();
}

export async function fetchResume(id: string): Promise<ResumeData> {
  const response = await fetch(`${API_BASE}/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch resume');
  }
  return response.json();
}

export async function createResume(): Promise<ResumeData> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error('Failed to create resume');
  }
  return response.json();
}

export async function updateResume(id: string, data: Omit<ResumeData, 'id'>): Promise<ResumeData> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to update resume');
  }
  return response.json();
}

export async function deleteResume(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete resume');
  }
}

export async function updateTemplate(id: string, template: string): Promise<void> {
  const response = await fetch(`${API_BASE}/${id}/template`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ template }),
  });
  if (!response.ok) {
    throw new Error('Failed to update template');
  }
}

export async function exportResumeAsJson(id: string): Promise<Omit<ResumeData, 'id'>> {
  const response = await fetch(`${API_BASE}/${id}/export`);
  if (!response.ok) {
    throw new Error('Failed to export resume');
  }
  return response.json();
}

export async function importResumeFromJson(data: Omit<ResumeData, 'id'>): Promise<ResumeData> {
  const response = await fetch(`${API_BASE}/import`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to import resume');
  }
  return response.json();
}

export interface UploadedFile {
  filename: string;
  type: string;
}

export interface ChatResponse {
  response: string;
  updatedResume: ResumeData | null;
  uploadedFiles?: UploadedFile[];
}

export async function sendChatMessage(resumeId: string, message: string, files?: File[]): Promise<ChatResponse> {
  const formData = new FormData();
  formData.append('message', message);

  if (files && files.length > 0) {
    files.forEach(file => {
      formData.append('files', file);
    });
  }

  const response = await fetch(`/api/chat/${resumeId}`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    let errorMessage = 'Failed to send message';
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
    } catch {
      // Response body might not be JSON
      errorMessage = `Server error: ${response.status} ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

export interface UploadFilesResponse {
  success: boolean;
  uploadedFiles: UploadedFile[];
  errors?: string[];
  totalFiles: number;
}

export async function uploadChatFiles(resumeId: string, files: File[]): Promise<UploadFilesResponse> {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('files', file);
  });

  const response = await fetch(`/api/chat/${resumeId}/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to upload files');
  }
  return response.json();
}

export async function getChatFiles(resumeId: string): Promise<{ files: UploadedFile[] }> {
  const response = await fetch(`/api/chat/${resumeId}/files`);
  if (!response.ok) {
    throw new Error('Failed to get files');
  }
  return response.json();
}

export async function removeChatFile(resumeId: string, filename: string): Promise<void> {
  const response = await fetch(`/api/chat/${resumeId}/files/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to remove file');
  }
}

export async function clearChatHistory(resumeId: string): Promise<void> {
  const response = await fetch(`/api/chat/${resumeId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to clear chat history');
  }
}
