import { createNoopRealtimeChannel, hasValidSupabaseConfig, supabase } from '@/lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';
import type { PushDispatchLog } from '@/types/domain';

export async function listPushDispatchLogs(familyCode: string): Promise<PushDispatchLog[]> {
  if (!hasValidSupabaseConfig) {
    return [];
  }

  const { data, error } = await supabase
    .from('push_dispatch_logs')
    .select(
      'id, family_code, event_type, title, body, sent_count, success_count, failure_count, invalid_token_count, created_at',
    )
    .eq('family_code', familyCode)
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    ...(row as PushDispatchLog),
    sent_count: Number((row as PushDispatchLog).sent_count),
    success_count: Number((row as PushDispatchLog).success_count),
    failure_count: Number((row as PushDispatchLog).failure_count),
    invalid_token_count: Number((row as PushDispatchLog).invalid_token_count),
  }));
}

export function subscribePushDispatchLogs(familyCode: string, onChange: () => void): RealtimeChannel {
  if (!hasValidSupabaseConfig) {
    return createNoopRealtimeChannel();
  }

  return supabase
    .channel(`push-logs:${familyCode}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'push_dispatch_logs', filter: `family_code=eq.${familyCode}` },
      onChange,
    )
    .subscribe();
}