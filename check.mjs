import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function check() {
  const { data, error } = await supabase.from('events').select('*');
  console.log('Events Data:', data);
  if (error) console.error('Events Error:', error);

  const { data: oData, error: oError } = await supabase.from('organizations').select('*');
  console.log('Orgs Data:', oData);
}

check();
