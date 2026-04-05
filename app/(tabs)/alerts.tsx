import { useCallback, useEffect, useState } from 'react';

import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui/GlassCard';
import { listPushDispatchLogs, subscribePushDispatchLogs } from '@/lib/pushLogs';
import { useAuth } from '@/providers/AuthProvider';
import type { PushDispatchLog } from '@/types/domain';

export default function AlertsScreen() {
  const { familyCode } = useAuth();
  const [logs, setLogs] = useState<PushDispatchLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLogs = useCallback(async () => {
    if (!familyCode) return;

    setLoading(true);
    try {
      const rows = await listPushDispatchLogs(familyCode);
      setLogs(rows);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load alerts.';
      Alert.alert('KinKeep', message);
    } finally {
      setLoading(false);
    }
  }, [familyCode]);

  useEffect(() => {
    loadLogs().catch(() => undefined);
  }, [loadLogs]);

  useEffect(() => {
    if (!familyCode) return;

    const channel = subscribePushDispatchLogs(familyCode, () => {
      loadLogs().catch(() => undefined);
    });

    return () => {
      channel.unsubscribe();
    };
  }, [familyCode, loadLogs]);

  return (
    <LinearGradient colors={['#FFF9F2', '#EDF6FF', '#F2FBF8']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <Text className="mt-8 text-3xl text-[#18334C]" style={{ fontFamily: 'SoraBold' }}>
          Alert Receipts
        </Text>
        <Text className="mt-1 text-sm text-[#55728C]" style={{ fontFamily: 'ManropeMedium' }}>
          Push delivery status and automatic token cleanup records
        </Text>

        <GlassCard className="mt-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
              Delivery Logs
            </Text>
            <Pressable onPress={loadLogs} className="rounded-xl bg-[#74D9CB] px-3 py-2">
              <Text className="text-xs text-[#103B43]" style={{ fontFamily: 'ManropeBold' }}>
                {loading ? 'Refreshing...' : 'Refresh'}
              </Text>
            </Pressable>
          </View>
          <Text className="mt-2 text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
            Latest 30 broadcasts for family {familyCode ?? 'N/A'}
          </Text>
        </GlassCard>

        <View className="mt-4 gap-3">
          {logs.map((log) => (
            <GlassCard key={log.id} className={log.failure_count > 0 ? 'border-amber-200' : ''}>
              <Text className="text-sm text-[#1F3853]" style={{ fontFamily: 'SoraSemiBold' }}>
                {log.title}
              </Text>
              <Text className="mt-1 text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                {log.body}
              </Text>
              <View className="mt-3 flex-row gap-2">
                <View className="rounded-xl bg-cyan-100 px-2 py-1">
                  <Text className="text-[11px] text-cyan-700" style={{ fontFamily: 'ManropeBold' }}>
                    Sent {log.sent_count}
                  </Text>
                </View>
                <View className="rounded-xl bg-emerald-100 px-2 py-1">
                  <Text className="text-[11px] text-emerald-700" style={{ fontFamily: 'ManropeBold' }}>
                    Success {log.success_count}
                  </Text>
                </View>
                <View className="rounded-xl bg-rose-100 px-2 py-1">
                  <Text className="text-[11px] text-rose-700" style={{ fontFamily: 'ManropeBold' }}>
                    Fail {log.failure_count}
                  </Text>
                </View>
              </View>
              <Text className="mt-2 text-[11px] text-amber-700" style={{ fontFamily: 'ManropeMedium' }}>
                Invalid tokens removed: {log.invalid_token_count}
              </Text>
              <Text className="mt-1 text-[11px] text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                {log.created_at}
              </Text>
            </GlassCard>
          ))}

          {!logs.length ? (
            <GlassCard>
              <Text className="text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                No dispatch logs yet. Trigger Check In or Panic in Safety tab to generate receipts.
              </Text>
            </GlassCard>
          ) : null}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
