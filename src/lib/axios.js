import { create } from 'axios';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;
const supabaseAuthToken = process.env.EXPO_PUBLIC_SUPABASE_AUTH_TOKEN;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

export const supabaseApi = create({
  baseURL: `${supabaseUrl.replace(/\/$/, '')}/rest/v1`,
  headers: {
    apikey: supabaseKey,
    ...(supabaseAuthToken ? { Authorization: `Bearer ${supabaseAuthToken}` } : {}),
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});
