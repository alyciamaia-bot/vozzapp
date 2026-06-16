import { createClient } from '@supabase/supabase-js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const env = (import.meta as any).env;

const supabaseUrl = env?.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = env?.VITE_SUPABASE_ANON_KEY || 'placeholder-key';
const chatServerUrl = env?.VITE_CHAT_SERVER_URL || 'http://localhost:4000';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const CHAT_SERVER_URL = chatServerUrl;

export const AUDIO_BUCKET = 'audio-files';
export const AVATAR_BUCKET = 'avatars';
export const POSTS_BUCKET = 'posts';
