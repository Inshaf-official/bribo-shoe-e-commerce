import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fxshjuuakujwbeenpbkr.supabase.co';
const supabaseKey = 'sb_publishable_Ji0A2-qGwNsswrwFVBQ12g_mGpCXkf1';

export const supabase = createClient(supabaseUrl, supabaseKey);
