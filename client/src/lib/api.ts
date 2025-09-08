import axios from 'axios';
import type { Subject, Topic, Subtopic, SubSubtopic, Content, AIConfig } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejar errores de API de forma centralizada
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// --- Definiciones de API --- //

// Ya no se necesitan interfaces locales. Se importan desde ../types.ts

// API de Materias
export const subjectsApi = {
  getAll: () => api.get<{ success: boolean; data: Subject[] }>('/subjects'),
  getById: (id: number) => api.get<{
    error: string; success: boolean; data: Subject & { topics: Topic[] } 
}>(`/subjects/${id}`),
  create: (data: { name: string; description?: string; color?: string }) =>
    api.post<{ success: boolean; data: Subject }>('/subjects', data),
  update: (id: number, data: { name?: string; description?: string; color?: string }) =>
    api.put<{ success: boolean; data: Subject }>(`/subjects/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/subjects/${id}`),
};

// API de Temas, Subtemas, etc.
export const topicsApi = {
  create: (data: { subject_id: number; title: string; description?: string; order_index?: number }) =>
    api.post<{ success: boolean; data: Topic }>('/topics', data),
  update: (id: number, data: { title?: string; description?: string; order_index?: number }) =>
    api.put<{ success: boolean; data: Topic }>(`/topics/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/topics/${id}`),
};

export const subtopicsApi = {
  create: (data: { topic_id: number; title: string; description?: string; order_index?: number }) =>
    api.post<{ success: boolean; data: Subtopic }>('/topics/subtopics', data),
  update: (id: number, data: { title?: string; description?: string; order_index?: number }) =>
    api.put<{ success: boolean; data: Subtopic }>(`/topics/subtopics/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/topics/subtopics/${id}`),
};

export const subSubtopicsApi = {
  create: (data: { subtopic_id: number; title: string; description?: string; order_index?: number }) =>
    api.post<{ success: boolean; data: SubSubtopic }>('/sub-subtopics', data),
  update: (id: number, data: { title?: string; description?: string; order_index?: number }) =>
    api.put<{ success: boolean; data: SubSubtopic }>(`/sub-subtopics/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/sub-subtopics/${id}`),
};

// API de Contenido
export const contentApi = {
  get: (subSubtopicId: number) =>
    api.get<{ success: boolean; data: { sub_subtopic: SubSubtopic; permanent_content?: Content; temporary_content?: Content; has_content: boolean } }>(`/content/${subSubtopicId}`),
  saveTemporary: (data: { sub_subtopic_id: number; content: string }) =>
    api.post<{ success: boolean; data: Content }>('/content/temporary', data),
  savePermanent: (data: { sub_subtopic_id: number; content: string }) =>
    api.post<{ success: boolean; data: Content }>('/content/permanent', data),
  deleteTemporary: (subSubtopicId: number) =>
    api.delete<{ success: boolean }>(`/content/temporary/${subSubtopicId}`),
  getTemporary: (subSubtopicId: number) =>
    api.get<{ success: boolean; data: { sub_subtopic: SubSubtopic; temporary_content?: Content; has_temporary_content: boolean } }>(`/content/temporary/${subSubtopicId}`),
};

// API de IA
export const aiApi = {
  getConfig: () => api.get<{ success: boolean; data: AIConfig }>('/ai/config'),
  saveConfig: (config: Partial<AIConfig>) => api.post<{ success: boolean; message: string }>('/ai/config', config),
  generateContent: (data: { sub_subtopic_id: number; prompt?: string; language?: string }) =>
    api.post<{ success: boolean; data: { content: string; sub_subtopic_id: number; } }>('/ai/generate', data),
  improveContent: (data: { sub_subtopic_id: number; current_content: string; improvement_type: 'expand' | 'simplify' | 'add_examples' | 'add_exercises'; language?: string }) =>
    api.post<{ success: boolean; data: { content: string; sub_subtopic_id: number; } }>('/ai/improve', data),
};

// API de Importación
export const importApi = {
  importTemario: (data: { subject_id: number; temario_text: string }) =>
    api.post<{ success: boolean; data: { statistics: any; topics_created: number } }>('/import/temario', data),
  validateTemario: (data: { temario_text: string }) =>
    api.post<{ success: boolean; data: { valid: boolean; errors: string[]; statistics: any; preview: any } }>('/import/validate', data),
};

export default api;
