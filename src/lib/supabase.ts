import { createClient } from '@supabase/supabase-js';

// Hardcoded Supabase credentials for development
const supabaseUrl = 'https://giapfmvpowrmvbjpxtym.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpYXBmbXZwb3dybXZianB4dHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3MzkyNzQsImV4cCI6MjA3NjMxNTI3NH0.UJQH_CN8iU6GHU36-mNewovkE71CZ34d2EEHC3mEEIY';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpYXBmbXZwb3dybXZianB4dHltIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDczOTI3NCwiZXhwIjoyMDc2MzE1Mjc0fQ._a0QcNoyoArvj9Z0nyiVVZwRK4sRFG5B-cmNf3U4QaY';

// Use service role key to bypass RLS for development
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// Database types
export interface Project {
  id: string;
  name: string;
  description?: string;
  prompt?: string;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Country {
  id: string;
  name: string;
  continent: string;
  population: number;
  gdp_per_capita: number;
  internet_penetration: number;
  mobile_penetration: number;
  tech_adoption_index: number;
  created_at: string;
}

export interface Persona {
  id: string;
  name: string;
  country_id: string;
  age: number;
  gender: string;
  income_level: string;
  education_level: string;
  occupation: string;
  tech_savviness: number;
  personality_traits: any;
  demographics: any;
  created_at: string;
  country?: Country;
}

export interface ProjectPersonaNode {
  id: string;
  project_id: string;
  node_id: string;
  persona_id: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  feedback?: string;
  confidence_score: number;
  lat: number;
  lon: number;
  created_at: string;
  persona?: Persona;
}

export interface AnalysisSession {
  id: string;
  project_id: string;
  name: string;
  description?: string;
  status: string;
  created_at: string;
  user_id: string;
}

export interface PersonaFeedback {
  id: string;
  project_persona_node_id: string;
  feedback_text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence_score: number;
  created_at: string;
}

export interface SessionState {
  id: string;
  project_id: string;
  user_id: string;
  session_name: string;
  analysis_input: string;
  selected_nodes: string[];
  focused_nodes: string[];
  analyzed_nodes: string[];
  feedback_list: any[];
  impact_score: number;
  analyzed_sentiment: boolean;
  show_all_nodes: boolean;
  show_focused_nodes: boolean;
  clicked_nodes: string[];
  current_voice_call: any;
  is_recording: boolean;
  live_transcript: string;
  analysis_progress: number;
  is_analyzing: boolean;
  is_focusing: boolean;
  show_feedback: boolean;
  is_calling: boolean;
  created_at: string;
  updated_at: string;
  last_accessed_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  default_session_name: string;
  auto_save: boolean;
  notifications_enabled: boolean;
  theme: string;
  language: string;
  created_at: string;
  updated_at: string;
}