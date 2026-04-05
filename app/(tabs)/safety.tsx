import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import * as Location from 'expo-location';

import { GlassCard } from '@/components/ui/GlassCard';
import { sendLocalAlert } from '@/lib/notifications';
import { notifyFamily } from '@/lib/push';
import { createSafetyEvent, listSafetyEvents, subscribeSafetyEvents } from '@/lib/safety';
import { useAuth } from '@/providers/AuthProvider';
import type { SafetyEvent } from '@/types/domain';

export default function SafetyScreen() {
  const { familyCode } = useAuth();
  const [events, setEvents] = useState<SafetyEvent[]>([]);
  const [watchSecondsLeft, setWatchSecondsLeft] = useState(0);
  const [panicTriggerLock, setPanicTriggerLock] = useState(false);

  const loadEvents = useCallback(async () => {
    if (!familyCode) return;
    const rows = await listSafetyEvents(familyCode);
    setEvents(rows);
  }, [familyCode]);

  useEffect(() => {
    loadEvents().catch(() => undefined);
  }, [loadEvents]);

  useEffect(() => {
    if (!familyCode) return;

    const channel = subscribeSafetyEvents(familyCode, () => {
      loadEvents().catch(() => undefined);
    });

    return () => {
      channel.unsubscribe();
    };
  }, [familyCode, loadEvents]);

  useEffect(() => {
    if (!watchSecondsLeft) return;

    const interval = setInterval(() => {
      setWatchSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [watchSecondsLeft]);

  const createLocationEvent = async (
    eventType: 'checkin' | 'panic' | 'watch_timeout',
    message: string,
  ) => {
    if (!familyCode) {
      Alert.alert('KinKeep', 'Sign in first.');
      return;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('KinKeep', 'Location permission is required for this action.');
      return;
    }

    const position = await Location.getCurrentPositionAsync({});

    await createSafetyEvent({
      familyCode,
      eventType,
      message,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    });
  };

  const triggerCheckIn = async () => {
    try {
      await createLocationEvent('checkin', 'Checked in safely.');
      if (familyCode) {
        await notifyFamily({
          familyCode,
          eventType: 'checkin',
          title: 'Family Check-in',
          body: 'A family member checked in safely.',
        });
      }
      await loadEvents();
      await sendLocalAlert('KinKeep check-in sent', 'Your family can now see your latest safe location.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Check-in failed.';
      Alert.alert('KinKeep', message);
    }
  };

  const triggerPanic = async (reason = 'Panic button triggered') => {
    try {
      await createLocationEvent('panic', reason);
      if (familyCode) {
        await notifyFamily({
          familyCode,
          eventType: 'panic',
          title: 'Panic Alert',
          body: 'Emergency event triggered. Open KinKeep Safety Hub now.',
        });
      }
      await loadEvents();
      await sendLocalAlert('KinKeep Panic Event', 'Emergency location update sent to family feed.');
      Alert.alert('KinKeep', 'Panic event sent.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Panic event failed.';
      Alert.alert('KinKeep', message);
    }
  };

  useEffect(() => {
    if (watchSecondsLeft !== 0 || panicTriggerLock) return;

    const latest = events[0];
    if (latest?.event_type === 'watch_timeout') return;

    setPanicTriggerLock(true);
    createLocationEvent('watch_timeout', 'Watch Over Me timer expired.')
      .then(async () => {
        if (familyCode) {
          await notifyFamily({
            familyCode,
            eventType: 'watch_timeout',
            title: 'Watch Timer Expired',
            body: 'A watch timer expired and generated an automatic safety event.',
          });
        }
      })
      .then(() => sendLocalAlert('Watch timer expired', 'Automatic safety event created.'))
      .then(() => loadEvents())
      .catch(() => undefined)
      .finally(() => setPanicTriggerLock(false));
  }, [watchSecondsLeft, panicTriggerLock, events, loadEvents, familyCode]);

  const timerLabel = useMemo(() => {
    const hours = Math.floor(watchSecondsLeft / 3600)
      .toString()
      .padStart(2, '0');
    const minutes = Math.floor((watchSecondsLeft % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (watchSecondsLeft % 60).toString().padStart(2, '0');

    return `${hours}:${minutes}:${seconds}`;
  }, [watchSecondsLeft]);

  return (
    <LinearGradient colors={['#FFF9F2', '#ECF6FF', '#F1FCF8']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <Text className="mt-8 text-3xl text-[#18334C]" style={{ fontFamily: 'SoraBold' }}>
          Safety Hub
        </Text>
        <Text className="mt-1 text-sm text-[#55728C]" style={{ fontFamily: 'ManropeMedium' }}>
          Check-ins, travel watchdog, and panic sharing
        </Text>

        <GlassCard className="mt-6">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Family Check-in Board
          </Text>
          <View className="mt-3 flex-row gap-2">
            <Pressable onPress={triggerCheckIn} className="flex-1 rounded-2xl bg-emerald-200 px-3 py-2">
              <Text className="text-center text-xs text-emerald-800" style={{ fontFamily: 'ManropeBold' }}>
                Check In
              </Text>
            </Pressable>
            <Pressable onPress={() => triggerPanic()} className="flex-1 rounded-2xl bg-rose-200 px-3 py-2">
              <Text className="text-center text-xs text-rose-800" style={{ fontFamily: 'ManropeBold' }}>
                Panic
              </Text>
            </Pressable>
          </View>
          <View className="mt-3 gap-2">
            {events.map((event) => (
              <View
                key={event.id}
                className={`rounded-2xl px-3 py-3 ${
                  event.event_type === 'panic'
                    ? 'bg-rose-50'
                    : event.event_type === 'watch_timeout'
                      ? 'bg-amber-50'
                      : 'bg-emerald-50'
                }`}>
                <Text className="text-sm text-[#1F3853]" style={{ fontFamily: 'ManropeBold' }}>
                  {event.message}
                </Text>
                <Text className="mt-1 text-[11px] text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                  {event.created_at}
                </Text>
              </View>
            ))}
            {!events.length ? (
              <Text className="text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                No safety events yet.
              </Text>
            ) : null}
          </View>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Watch Over Me
          </Text>
          <View className="mt-3 flex-row gap-3">
            <View className="flex-1 rounded-2xl bg-[#EFF6FF] px-3 py-3">
              <Text className="text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                Current Timer
              </Text>
              <Text className="mt-1 text-sm text-[#1F3853]" style={{ fontFamily: 'ManropeBold' }}>
                {timerLabel}
              </Text>
            </View>
            <View className="flex-1 rounded-2xl bg-[#EFFAF8] px-3 py-3">
              <Text className="text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                Auto Alert
              </Text>
              <Text className="mt-1 text-sm text-[#1F3853]" style={{ fontFamily: 'ManropeBold' }}>
                {watchSecondsLeft > 0 ? 'Armed' : 'Idle'}
              </Text>
            </View>
          </View>
          <View className="mt-3 flex-row gap-2">
            <Pressable onPress={() => setWatchSecondsLeft(30 * 60)} className="flex-1 rounded-2xl bg-[#74D9CB] px-3 py-2">
              <Text className="text-center text-xs text-[#10434B]" style={{ fontFamily: 'ManropeBold' }}>
                Start 30m
              </Text>
            </Pressable>
            <Pressable onPress={() => setWatchSecondsLeft(0)} className="flex-1 rounded-2xl border border-slate-200 bg-white px-3 py-2">
              <Text className="text-center text-xs text-[#2B5E7A]" style={{ fontFamily: 'ManropeBold' }}>
                Stop
              </Text>
            </Pressable>
          </View>
        </GlassCard>

        <GlassCard className="mt-4 border-rose-200 bg-rose-50">
          <Text className="text-base text-rose-700" style={{ fontFamily: 'SoraSemiBold' }}>
            Panic Button
          </Text>
          <Text className="mt-2 text-xs text-rose-700" style={{ fontFamily: 'ManropeMedium' }}>
            When triggered, this should broadcast live location to family contacts and create a safety event record in Supabase.
          </Text>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}