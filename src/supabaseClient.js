import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ffgsrkcnsjxdyfkryjgm.supabase.co';
const supabaseAnonKey = 'sb_publishable_elOdtA5RY3Vnr4FJmpMT1Q_rT3jk0V7';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);