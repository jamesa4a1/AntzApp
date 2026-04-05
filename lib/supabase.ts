import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { RealtimeChannel, createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const hasPlaceholderUrl = (supabaseUrl ?? '').includes('your-project-id.supabase.co');
const hasPlaceholderAnonKey = (supabaseAnonKey ?? '').includes('your-anon-public-key');

export const hasValidSupabaseConfig =
  Boolean(supabaseUrl) && Boolean(supabaseAnonKey) && !hasPlaceholderUrl && !hasPlaceholderAnonKey;

export function assertSupabaseConfigured() {
  if (hasValidSupabaseConfig) return;

  throw new Error(
    'Supabase is not configured. Update EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env with real values, then restart Expo.',
  );
}

export function createNoopRealtimeChannel(): RealtimeChannel {
  return {
    unsubscribe: () => 'ok',
  } as unknown as RealtimeChannel;
}

if (!hasValidSupabaseConfig) {
  console.warn(
    'Supabase env vars are missing or placeholder values are still set. Update .env and restart Expo.',
  );
}

const isServer = typeof window === 'undefined';

export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseAnonKey ?? 'placeholder-anon-key',
  {
    auth: {
      // Expo Router web rendering runs on Node first; skip persisted auth there.
      storage: isServer ? undefined : AsyncStorage,
      autoRefreshToken: !isServer,
      persistSession: !isServer,
      detectSessionInUrl: false,
    },
  },
);