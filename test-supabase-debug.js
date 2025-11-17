// Test Supabase connection with detailed debugging
import { createClient } from '@supabase/supabase-js';

console.log('🔍 Testing Supabase connection...');

const supabaseUrl = 'https://giapfmvpowrmvbjpxtym.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpYXBmbXZwb3dybXZianB4dHltIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDczOTI3NCwiZXhwIjoyMDc2MzE1Mjc0fQ._a0QcNoyoArvj9Z0nyiVVZwRK4sRFG5B-cmNf3U4QaY';

console.log('📡 URL:', supabaseUrl);
console.log('🔑 Key:', supabaseKey.substring(0, 20) + '...');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('1️⃣ Testing basic connection...');
    
    // Test 1: Try to get auth service
    const { data, error } = await supabase.auth.getSession();
    console.log('✅ Basic connection works');
    
    // Test 2: Try to create a user with admin API
    console.log('2️⃣ Testing user creation...');
    
    const testEmail = `test${Date.now()}@example.com`;
    console.log('📧 Creating user with email:', testEmail);
    
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email: testEmail,
      password: 'test123456',
      email_confirm: true,
      user_metadata: {
        name: 'Test User'
      }
    });
    
    if (userError) {
      console.error('❌ User creation failed:', userError.message);
      console.error('Full error:', userError);
    } else {
      console.log('✅ User created successfully:', userData.user?.id);
    }
    
    // Test 3: Try to list users
    console.log('3️⃣ Testing user list...');
    
    const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('❌ List users failed:', listError.message);
    } else {
      console.log('✅ Users listed successfully, count:', usersData.users?.length);
    }
    
  } catch (err) {
    console.error('❌ Connection test failed:', err.message);
    console.error('Full error:', err);
  }
}

testConnection();
