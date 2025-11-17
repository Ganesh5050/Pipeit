import { supabase, Project, ProjectPersonaNode, AnalysisSession } from '@/lib/supabase';
import { localProjectStorage } from './localProjectStorage';

export class ProjectService {
  private static instance: ProjectService;

  public static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  // Create a new project
  async createProject(projectData: {
    name: string;
    description?: string;
    prompt?: string;
  }): Promise<Project> {
    console.log('Creating project with data:', projectData);
    
    // Use a fixed user ID for development
    const userId = '00000000-0000-0000-0000-000000000000';

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          name: projectData.name,
          description: projectData.description,
          prompt: projectData.prompt,
          user_id: userId
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase error details:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        
        // If foreign key constraint fails, use local storage
        if (error.code === '23503') {
          console.log('Foreign key constraint error detected, using local storage fallback...');
          const localProject = localProjectStorage.createProject(projectData);
          console.log('Created local project:', localProject);
          return localProject;
        }
        
        // If RLS is still blocking, use local storage
        if (error.code === '42501') {
          console.log('RLS error detected, using local storage fallback...');
          const localProject = localProjectStorage.createProject(projectData);
          console.log('Created local project:', localProject);
          return localProject;
        }
        
        throw new Error(`Failed to create project: ${error.message} (Code: ${error.code})`);
      }

      console.log('Project created successfully:', data);
      return data;
    } catch (err) {
      console.error('Unexpected error:', err);
      throw err;
    }
  }

  // Get all projects for the current user
  async getProjects(): Promise<Project[]> {
    try {
      // Use a fixed user ID for development
      const userId = '00000000-0000-0000-0000-000000000000';

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects from Supabase:', error);
        // Fallback to local storage
        console.log('Using local storage fallback for projects');
        return localProjectStorage.getProjects();
      }

      // Get projects from both Supabase and local storage
      const supabaseProjects = data || [];
      const localProjects = localProjectStorage.getProjects();
      
      // Combine and deduplicate projects
      const allProjects = [...supabaseProjects];
      
      // Add local projects that don't exist in Supabase
      localProjects.forEach(localProject => {
        if (!supabaseProjects.find(p => p.id === localProject.id)) {
          allProjects.push(localProject);
        }
      });
      
      // Sort by creation date
      allProjects.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      console.log('Loaded projects:', allProjects.length, 'total (', supabaseProjects.length, 'from Supabase,', localProjects.length, 'from local storage)');
      return allProjects;
    } catch (err) {
      console.error('Unexpected error fetching projects:', err);
      // Fallback to local storage
      console.log('Using local storage fallback due to error');
      return localProjectStorage.getProjects();
    }
  }

  // Get a single project
  async getProject(projectId: string): Promise<Project | null> {
    // Skip Supabase call for local projects (non-UUID format)
    if (projectId.startsWith('local-')) {
      console.log('Skipping Supabase fetch for local project:', projectId);
      return null;
    }

    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', userId)
      .single();

    if (error) {
      throw new Error(`Failed to fetch project: ${error.message}`);
    }

    return data;
  }

  // Update a project
  async updateProject(projectId: string, updates: Partial<Project>): Promise<Project> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const { data, error } = await supabase
      .from('projects')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', projectId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update project: ${error.message}`);
    }

    return data;
  }

  // Delete a project
  async deleteProject(projectId: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)
      .eq('user_id', userId);

    if (error) {
      console.warn('Delete project failed on Supabase, falling back to local storage:', error.message)
      // local fallback
      try { localProjectStorage.deleteProject(projectId) } catch {}
    }
  }

  // Get project persona nodes
  async getProjectPersonaNodes(projectId: string): Promise<ProjectPersonaNode[]> {
    // Skip Supabase call for local projects (non-UUID format)
    if (projectId.startsWith('local-')) {
      console.log('Skipping Supabase fetch for local project persona nodes:', projectId);
      return [];
    }

    const { data, error } = await supabase
      .from('project_persona_nodes')
      .select(`
        *,
        persona:personas(
          *,
          country:countries(*)
        )
      `)
      .eq('project_id', projectId)
      .order('node_id');

    if (error) {
      throw new Error(`Failed to fetch project persona nodes: ${error.message}`);
    }

    return data || [];
  }

  // Create analysis session
  async createAnalysisSession(sessionData: {
    project_id: string;
    name: string;
    description?: string;
  }): Promise<AnalysisSession> {
    const { data: { user } } = await supabase.auth.getUser();
    
    // For development/testing, use a default user ID if no user is authenticated
    const userId = user?.id || '00000000-0000-0000-0000-000000000000';

    const { data, error } = await supabase
      .from('analysis_sessions')
      .insert({
        ...sessionData,
        user_id: userId
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create analysis session: ${error.message}`);
    }

    return data;
  }

  // Get analysis sessions for a project
  async getAnalysisSessions(projectId: string): Promise<AnalysisSession[]> {
    const { data, error } = await supabase
      .from('analysis_sessions')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch analysis sessions: ${error.message}`);
    }

    return data || [];
  }

  // Subscribe to real-time project changes
  subscribeToProjectChanges(callback: (payload: any) => void) {
    return supabase
      .channel('project_changes')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'projects' 
        }, 
        callback
      )
      .subscribe();
  }
}
