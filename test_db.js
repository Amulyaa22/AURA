import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qvruymusfoflxqkztvis.supabase.co';
const supabaseKey = 'sb_publishable__MSBao88cf8uVZCrW2eIRA_QXOBhWtA';
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  try {
    const { data, error } = await supabase.from('users').select('count');
    if (error) {
      console.error('Connection failed:', error.message);
    } else {
      console.log('Connection successful:', data);
    }
  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

test();
