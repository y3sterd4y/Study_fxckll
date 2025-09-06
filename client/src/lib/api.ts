import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// Tipos de datos
export interface Subject {
  id: number
  name: string
  description: string
  color: string
  created_at: string
  updated_at: string
  topics_count: number
  subtopics_count: number
}

export interface Topic {
  id: number
  subject_id: number
  title: string
  description: string
  order_index: number
  created_at: string
  updated_at: string
  subtopics_count: number
  subtopics?: Subtopic[]
}

export interface Subtopic {
  id: number
  topic_id: number
  title: string
  description: string
  order_index: number
  created_at: string
  updated_at: string
  sub_subtopics_count: number
  sub_subtopics?: SubSubtopic[]
}

export interface SubSubtopic {
  id: number
  subtopic_id: number
  title: string
  description: string
  order_index: number
  created_at: string
  updated_at: string
  content_id?: number
  content_text?: string
  is_temporary?: boolean
}

export interface Content {
  id: number
  sub_subtopic_id: number
  content_text: string
  content_type: string
  ai_generated: boolean
  is_temporary: boolean
  created_at: string
  updated_at: string
}

export interface AIConfig {
  id?: number
  api_key: string
  model: string
  max_tokens: number
  temperature: number
  created_at?: string
  updated_at?: string
}

// API de materias
export const subjectsApi = {
  getAll: () => api.get<{ success: boolean; data: Subject[] }>('/subjects'),
  getById: (id: number) => api.get<{ success: boolean; data: Subject & { topics: Topic[] } }>(`/subjects/${id}`),
  create: (data: { name: string; description?: string; color?: string }) =>
    api.post<{ success: boolean; data: Subject }>('/subjects', data),
  update: (id: number, data: { name?: string; description?: string; color?: string }) =>
    api.put<{ success: boolean; data: Subject }>(`/subjects/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/subjects/${id}`),
}

// API de temas
export const topicsApi = {
  create: (data: { subject_id: number; title: string; description?: string; order_index?: number }) =>
    api.post<{ success: boolean; data: Topic }>('/topics', data),
  update: (id: number, data: { title?: string; description?: string; order_index?: number }) =>
    api.put<{ success: boolean; data: Topic }>(`/topics/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/topics/${id}`),
}

// API de subtemas
export const subtopicsApi = {
  create: (data: { topic_id: number; title: string; description?: string; order_index?: number }) =>
    api.post<{ success: boolean; data: Subtopic }>('/topics/subtopics', data),
  update: (id: number, data: { title?: string; description?: string; order_index?: number }) =>
    api.put<{ success: boolean; data: Subtopic }>(`/topics/subtopics/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/topics/subtopics/${id}`),
}

// API de sub-subtemas
export const subSubtopicsApi = {
  create: (data: { subtopic_id: number; title: string; description?: string; order_index?: number }) =>
    api.post<{ success: boolean; data: SubSubtopic }>('/sub-subtopics', data),
  update: (id: number, data: { title?: string; description?: string; order_index?: number }) =>
    api.put<{ success: boolean; data: SubSubtopic }>(`/sub-subtopics/${id}`, data),
  delete: (id: number) => api.delete<{ success: boolean }>(`/sub-subtopics/${id}`),
}

// API de contenido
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
}

// API de IA
export const aiApi = {
  getConfig: () => api.get<{ success: boolean; data: AIConfig }>('/ai/config'),
  saveConfig: (config: AIConfig) => api.post<{ success: boolean }>('/ai/config', config),
  generateContent: (data: { sub_subtopic_id: number; prompt?: string; language?: string }) =>
    api.post<{ success: boolean; data: { content: string; sub_subtopic_id: number; sub_subtopic_title: string; tokens_used: number } }>('/ai/generate', data),
  improveContent: (data: { sub_subtopic_id: number; current_content: string; improvement_type: 'expand' | 'simplify' | 'add_examples' | 'add_exercises'; language?: string }) =>
    api.post<{ success: boolean; data: { content: string; sub_subtopic_id: number; improvement_type: string; tokens_used: number } }>('/ai/improve', data),
}

// API de importación
export const importApi = {
  importTemario: (data: { subject_id: number; temario_text: string }) =>
    api.post<{ success: boolean; data: { statistics: any; topics_created: number } }>('/import/temario', data),
  validateTemario: (data: { temario_text: string }) =>
    api.post<{ success: boolean; data: { valid: boolean; errors: string[]; statistics: any; preview: any } }>('/import/validate', data),
}

export default api
