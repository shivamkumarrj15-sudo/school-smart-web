// ==========================================
// SUPABASE PRODUCTION SERVICE CONNECTION TEMPLATE
// ==========================================

// If you decide to transition from the Database Simulator to a live Supabase project:
// 1. Install the Supabase client: npm install @supabase/supabase-js
// 2. Uncomment the code below and fill in your .env variables

/*
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase URL or Anon Key is missing. The application is running in high-fidelity LOCAL STORAGE SIMULATOR mode. Configure your .env to connect to live database.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
*/

export const isSupabaseConfigured = false;
