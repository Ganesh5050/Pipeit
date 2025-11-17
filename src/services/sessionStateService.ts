import { supabase } from '@/lib/supabase';
import { localSessionStorage } from './localSessionStorage';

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

export class SessionStateService {
  private static instance: SessionStateService;

  public static getInstance(): SessionStateService {
    if (!SessionStateService.instance) {
      SessionStateService.instance = new SessionStateService();
    }
    return SessionStateService.instance;
  }

  // Get user preferences
  async getUserPreferences(): Promise<UserPreferences | null> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // If no user is authenticated, return default preferences
    if (!user?.id) {
      console.log('No authenticated user - using default preferences');
      return {
        id: 'guest-default',
        user_id: 'guest',
        theme: 'light',
        language: 'en',
        default_session_name: 'Default Session',
        auto_save: true,
        notifications_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.warn('Failed to fetch user preferences, using defaults:', error.message);
      return {
        id: `${user.id}-default`,
        user_id: user.id,
        theme: 'light',
        language: 'en',
        default_session_name: 'Default Session',
        auto_save: true,
        notifications_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    return data || {
      id: `${user.id}-default`,
      user_id: user.id,
      theme: 'light',
      language: 'en',
      default_session_name: 'Default Session',
      auto_save: true,
      notifications_enabled: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  // Create or update user preferences
  async upsertUserPreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // If no user is authenticated, return local preferences
    if (!user?.id) {
      console.log('No authenticated user - saving preferences locally');
      return { 
        id: 'guest-local',
        user_id: 'guest',
        theme: 'light',
        language: 'en',
        default_session_name: 'Default Session',
        auto_save: true,
        notifications_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...preferences 
      };
    }
    
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: user.id,
        ...preferences,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.warn('Failed to save user preferences:', error.message);
      return {
        id: `${user.id}-fallback`,
        user_id: user.id,
        theme: 'light',
        language: 'en',
        default_session_name: 'Default Session',
        auto_save: true,
        notifications_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...preferences
      };
    }

    return data;
  }

  // Get session state for a project
  async getSessionState(projectId: string, sessionName?: string): Promise<SessionState | null> {
    // Skip Supabase call for local projects (non-UUID format)
    if (projectId.startsWith('local-')) {
      console.log('Skipping Supabase fetch for local project session:', projectId);
      return null;
    }

    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const session = sessionName || (await this.getUserPreferences())?.default_session_name || 'Main Session';

    const { data, error } = await supabase
      .from('session_states')
      .select('*')
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .eq('session_name', session)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to fetch session state: ${error.message}`);
    }

    return data;
  }

  // Save session state
  async saveSessionState(projectId: string, sessionData: Partial<SessionState>, sessionName?: string): Promise<SessionState> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const session = sessionName || (await this.getUserPreferences())?.default_session_name || 'Main Session';

    const { data, error } = await supabase
      .from('session_states')
      .upsert({
        project_id: projectId,
        user_id: userId,
        session_name: session,
        ...sessionData,
        updated_at: new Date().toISOString(),
        last_accessed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save session state: ${error.message}`);
    }

    return data;
  }

  // Get all sessions for a project
  async getProjectSessions(projectId: string): Promise<SessionState[]> {
    // Skip Supabase call for local projects (non-UUID format)
    if (projectId.startsWith('local-')) {
      console.log('Skipping Supabase fetch for local project sessions:', projectId);
      return localSessionStorage.getProjectSessions(projectId);
    }

    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    try {
      const { data, error } = await supabase
        .from('session_states')
        .select('*')
        .eq('project_id', projectId)
        .eq('user_id', userId)
        .order('last_accessed_at', { ascending: false });

      if (error) {
        console.error('Error fetching sessions from Supabase:', error);
        // Fallback to local storage
        console.log('Using local storage fallback for sessions');
        return localSessionStorage.getProjectSessions(projectId);
      }

      // Get sessions from both Supabase and local storage
      const supabaseSessions = data || [];
      const localSessions = localSessionStorage.getProjectSessions(projectId);
      
      // Combine and deduplicate sessions
      const allSessions = [...supabaseSessions];
      
      // Add local sessions that don't exist in Supabase
      localSessions.forEach(localSession => {
        if (!supabaseSessions.find(s => s.id === localSession.id)) {
          allSessions.push(localSession);
        }
      });
      
      // Sort by last accessed date
      allSessions.sort((a, b) => new Date(b.last_accessed_at).getTime() - new Date(a.last_accessed_at).getTime());
      
      console.log('Loaded sessions:', allSessions.length, 'total (', supabaseSessions.length, 'from Supabase,', localSessions.length, 'from local storage)');
      return allSessions;
    } catch (err) {
      console.error('Unexpected error fetching sessions:', err);
      // Fallback to local storage
      console.log('Using local storage fallback due to error');
      return localSessionStorage.getProjectSessions(projectId);
    }
  }

  // Delete a session
  async deleteSession(sessionId: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const { error } = await supabase
      .from('session_states')
      .delete()
      .eq('id', sessionId)
      .eq('user_id', userId);

    if (error) {
      console.warn('Delete session failed on Supabase, falling back to local storage:', error.message)
      try { localSessionStorage.deleteSession(sessionId) } catch {}
    }
  }

  // Auto-save session state (called periodically)
  async autoSaveSessionState(projectId: string, sessionData: Partial<SessionState>): Promise<void> {
    const preferences = await this.getUserPreferences();
    
    if (preferences?.auto_save) {
      try {
        await this.saveSessionState(projectId, sessionData);
      } catch (error) {
        console.warn('Auto-save failed:', error);
      }
    }
  }

  // Create a new session
  async createSession(projectId: string, sessionName: string, description?: string): Promise<SessionState> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    try {
      const { data, error } = await supabase
        .from('session_states')
        .insert({
          project_id: projectId,
          user_id: userId,
          session_name: sessionName,
          analysis_input: description || '',
          selected_nodes: [],
          focused_nodes: [],
          analyzed_nodes: [],
          feedback_list: [],
          impact_score: 0,
          analyzed_sentiment: false,
          show_all_nodes: false,
          show_focused_nodes: false,
          clicked_nodes: [],
          current_voice_call: null,
          is_recording: false,
          live_transcript: '',
          analysis_progress: 0,
          is_analyzing: false,
          is_focusing: false,
          show_feedback: false,
          is_calling: false
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase session creation error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        // If RLS or foreign key constraint fails, use local storage
        if (error.code === '42501' || error.code === '23503') {
          console.log('Using local storage fallback for session creation...');
          const localSession = localSessionStorage.createSession(projectId, sessionName, description);
          return localSession;
        }
        
        throw new Error(`Failed to create session: ${error.message} (Code: ${error.code})`);
      }

      console.log('Session created successfully in Supabase:', data);
      return data;
    } catch (err) {
      console.error('Unexpected error creating session:', err);
      // Fallback to local storage
      console.log('Using local storage fallback due to error');
      const localSession = localSessionStorage.createSession(projectId, sessionName, description);
      return localSession;
    }
  }

  // Resume session (loads state and updates last_accessed_at)
  async resumeSession(sessionId: string): Promise<SessionState> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const { data, error } = await supabase
      .from('session_states')
      .update({
        last_accessed_at: new Date().toISOString()
      })
      .eq('id', sessionId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to resume session: ${error.message}`);
    }

    return data;
  }
}
