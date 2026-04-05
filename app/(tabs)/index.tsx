import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui/GlassCard';
import { useAuth } from '@/providers/AuthProvider';

const spendTrend = [48, 62, 54, 78, 68];

export default function HomeScreen() {
  const { profile, signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  const onSignOut = async () => {
    setBusy(true);
    await signOut();
    setBusy(false);
  };

  return (
    <LinearGradient colors={['#020712', '#08172D', '#04192A']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <View className="mt-8 flex-row items-start justify-between">
          <View>
            <Text className="text-sm text-cyan-100/80" style={{ fontFamily: 'ManropeMedium' }}>
              KinKeep Family Hub
            </Text>
            <Text className="mt-1 text-3xl text-white" style={{ fontFamily: 'SoraBold' }}>
              Family HQ
            </Text>
            <Text className="mt-1 text-xs text-cyan-100/80" style={{ fontFamily: 'ManropeMedium' }}>
              {profile?.full_name ?? 'Family member'} • {profile?.family_code ?? 'No family code'}
            </Text>
          </View>
          <Pressable onPress={onSignOut} disabled={busy} className="rounded-2xl border border-cyan-200/30 bg-cyan-200/10 px-3 py-2">
            <Text className="text-xs text-cyan-100" style={{ fontFamily: 'ManropeMedium' }}>
              {busy ? 'Signing out...' : 'Sign Out'}
            </Text>
          </Pressable>
        </View>

        <GlassCard className="mt-6">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Resource Engine
          </Text>
          <Text className="mt-1 text-xs text-slate-200" style={{ fontFamily: 'ManropeMedium' }}>
            Pantry low stock: rice, cooking oil, eggs
          </Text>
          <View className="mt-4 flex-row gap-3">
            <View className="flex-1 rounded-2xl bg-white/10 px-3 py-3">
              <Text className="text-[11px] text-slate-200" style={{ fontFamily: 'ManropeMedium' }}>
                Essentials Left
              </Text>
              <Text className="mt-1 text-xl text-white" style={{ fontFamily: 'SoraSemiBold' }}>
                73%
              </Text>
            </View>
            <View className="flex-1 rounded-2xl bg-white/10 px-3 py-3">
              <Text className="text-[11px] text-slate-200" style={{ fontFamily: 'ManropeMedium' }}>
                Multicab Service
              </Text>
              <Text className="mt-1 text-xl text-white" style={{ fontFamily: 'SoraSemiBold' }}>
                12 days
              </Text>
            </View>
          </View>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Shared Financial Hub
          </Text>
          <Text className="mt-1 text-xs text-slate-200" style={{ fontFamily: 'ManropeMedium' }}>
            Bills this month: 4 paid, 2 pending
          </Text>
          <View className="mt-4 flex-row items-end gap-2">
            {spendTrend.map((bar, index) => (
              <View key={bar + index} className="flex-1 rounded-2xl bg-cyan-300/20 p-1">
                <View style={{ height: bar }} className="rounded-xl bg-cyan-200" />
              </View>
            ))}
          </View>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Smart Meal Planner
          </Text>
          <Text className="mt-2 text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
            Tonight: Chicken Tinola
          </Text>
          <Text className="mt-1 text-xs text-slate-200" style={{ fontFamily: 'ManropeMedium' }}>
            Missing ingredient: Sayote (tap to add to shopping list)
          </Text>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Safety Snapshot
          </Text>
          <View className="mt-3 flex-row gap-3">
            <View className="flex-1 rounded-2xl bg-emerald-300/15 px-3 py-3">
              <Text className="text-[11px] text-emerald-100" style={{ fontFamily: 'ManropeMedium' }}>
                Last Check-in
              </Text>
              <Text className="mt-1 text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
                8:42 PM
              </Text>
            </View>
            <View className="flex-1 rounded-2xl bg-rose-300/15 px-3 py-3">
              <Text className="text-[11px] text-rose-100" style={{ fontFamily: 'ManropeMedium' }}>
                Watch Over Me
              </Text>
              <Text className="mt-1 text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
                Off
              </Text>
            </View>
          </View>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}
