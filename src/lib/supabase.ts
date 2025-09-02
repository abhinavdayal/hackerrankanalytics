import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      sessions: {
        Row: {
          id: string;
          name: string;
          created_at: string;
          user_id: string;
          file_count: number;
        };
        Insert: {
          id?: string;
          name: string;
          user_id: string;
          file_count?: number;
        };
        Update: {
          name?: string;
          file_count?: number;
        };
      };
      uploaded_files: {
        Row: {
          id: string;
          session_id: string;
          filename: string;
          data: any;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          filename: string;
          data: any;
        };
        Update: {
          filename?: string;
          data?: any;
        };
      };
    };
  };
};