import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://zdeafiyqupwuwiqdlqjv.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkZWFmaXlxdXB3dXdpcWRscWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY2NjEzODUsImV4cCI6MjEwMjIzNzM4NX0.X_FLz7Ur3CBZ4vdO-Zzek5JEPY1AiKIKdiECIWaB0mY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
