export interface Subject {
  id: number;
  name: string;
  description?: string;
  color?: string;
  topics_count: number;
  subtopics_count: number;
  created_at: string;
  updated_at?: string;
  topics?: Topic[];
}

export interface Topic {
  id: number;
  title: string;
  subject_id: number;
  description?: string;
  order_index: number;
  subtopics_count: number;
  sub_subtopics_count: number;
  created_at: string;
  updated_at?: string;
  subtopics?: Subtopic[];
}

export interface Subtopic {
  id: number;
  title: string;
  topic_id: number;
  description?: string;
  order_index: number;
  sub_subtopics_count: number;
  created_at: string;
  updated_at?: string;
  sub_subtopics?: SubSubtopic[];
}

export interface SubSubtopic {
  id: number;
  title: string;
  subtopic_id: number;
  description?: string;
  order_index: number;
  created_at: string;
  updated_at?: string;
  has_content?: number; 
  content_id?: number;
  content_text?: string;
  is_temporary?: number;
}

export interface Content {
  id: number;
  sub_subtopic_id: number;
  content_text: string;
  content_type: string;
  is_temporary: number;
  ai_generated: number;
  created_at: string;
  updated_at: string;
  sub_subtopic_title: string;
  subtopic_title: string;
  topic_title: string;
  subject_name: string;
}

export interface AIConfig {
  provider: 'google' | 'openrouter';
  api_key: string;
  model?: string;
  max_tokens?: number;
  temperature?: number;
  base_url?: string;
}
