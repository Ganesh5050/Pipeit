// Test Supabase connection directly
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://giapfmvpowrmvbjpxtym.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpYXBmbXZwb3dybXZianB4dHltIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDczOTI3NCwiZXhwIjoyMDc2MzE1Mjc0fQ._a0QcNoyoArvj9Z0nyiVVZwRK4sRFG5B-cmNf3U4QaY'
);

async function testSupabase() {
  try {
    console.log('Testing Supabase connection...');
    
    // Test creating a user
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'test@example.com',
      password: 'test123456',
      email_confirm: true,
      user_metadata: {
        name: 'Test User'
      }
    });

    if (error) {
      console.error('❌ Supabase error:', error.message);
    } else {
      console.log('✅ Supabase user created:', data.user?.id);
    }
    
  } catch (err) {
    console.error('❌ Connection error:', err.message);
  }
}

testSupabase();
