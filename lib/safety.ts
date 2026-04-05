import { RealtimeChannel } from '@supabase/supabase-js';

import { createNoopRealtimeChannel, hasValidSupabaseConfig, supabase } from '@/lib/supabase';
import type { SafetyEvent } from '@/types/domain';

export async function listSafetyEvents(familyCode: string): Promise<SafetyEvent[]> {
  if (!hasValidSupabaseConfig) {
    return [];
  }

  const { data, error } = await supabase
    .from('safety_events')
    .select('id, family_code, event_type, message, latitude, longitude, created_at')
    .eq('family_code', familyCode)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) throw error;
  return (data ?? []) as SafetyEvent[];
}

export async function createSafetyEvent(input: {
  familyCode: string;
  eventType: 'checkin' | 'panic' | 'watch_timeout';
  message: string;
  latitude?: number | null;
  longitude?: number | null;
}) {
  if (!hasValidSupabaseConfig) {
    return;
  }

  const { error } = await supabase.from('safety_events').insert({
    family_code: input.familyCode,
    event_type: input.eventType,
    message: input.message,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
  });

  if (error) throw error;
}

export function subscribeSafetyEvents(familyCode: string, onChange: () => void): RealtimeChannel {
  if (!hasValidSupabaseConfig) {
    return createNoopRealtimeChannel();
  }

  return supabase
    .channel(`safety:${familyCode}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'safety_events', filter: `family_code=eq.${familyCode}` },
      onChange,
    )
    .subscribe();
}