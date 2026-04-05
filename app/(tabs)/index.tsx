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
    <LinearGradient colors={['#FFF9F2', '#EFF8FF', '#F1FCF8']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <View className="mt-8 flex-row items-start justify-between">
          <View>
            <Text className="text-sm text-[#2D6F81]" style={{ fontFamily: 'ManropeMedium' }}>
              KinKeep Family Hub
            </Text>
            <Text className="mt-1 text-3xl text-[#18334C]" style={{ fontFamily: 'SoraBold' }}>
              Family HQ
            </Text>
            <Text className="mt-1 text-xs text-[#56738D]" style={{ fontFamily: 'ManropeMedium' }}>
              {profile?.full_name ?? 'Family member'} • {profile?.family_code ?? 'No family code'}
            </Text>
          </View>
          <Pressable onPress={onSignOut} disabled={busy} className="rounded-2xl border border-slate-200 bg-white px-3 py-2">
            <Text className="text-xs text-[#2B5E7A]" style={{ fontFamily: 'ManropeMedium' }}>
              {busy ? 'Signing out...' : 'Sign Out'}
            </Text>
          </Pressable>
        </View>

        <GlassCard className="mt-6">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Resource Engine
          </Text>
          <Text className="mt-1 text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
            Pantry low stock: rice, cooking oil, eggs
          </Text>
          <View className="mt-4 flex-row gap-3">
            <View className="flex-1 rounded-2xl bg-[#EFFAF8] px-3 py-3">
              <Text className="text-[11px] text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                Essentials Left
              </Text>
              <Text className="mt-1 text-xl text-[#18465A]" style={{ fontFamily: 'SoraSemiBold' }}>
                73%
              </Text>
            </View>
            <View className="flex-1 rounded-2xl bg-[#EEF4FF] px-3 py-3">
              <Text className="text-[11px] text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                Multicab Service
              </Text>
              <Text className="mt-1 text-xl text-[#1A4266]" style={{ fontFamily: 'SoraSemiBold' }}>
                12 days
              </Text>
            </View>
          </View>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Shared Financial Hub
          </Text>
          <Text className="mt-1 text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
            Bills this month: 4 paid, 2 pending
          </Text>
          <View className="mt-4 flex-row items-end gap-2">
            {spendTrend.map((bar, index) => (
              <View key={bar + index} className="flex-1 rounded-2xl bg-[#E8F4FF] p-1">
                <View style={{ height: bar }} className="rounded-xl bg-[#77CAE3]" />
              </View>
            ))}
          </View>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Smart Meal Planner
          </Text>
          <Text className="mt-2 text-sm text-[#1E3A52]" style={{ fontFamily: 'ManropeBold' }}>
            Tonight: Chicken Tinola
          </Text>
          <Text className="mt-1 text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
            Missing ingredient: Sayote (tap to add to shopping list)
          </Text>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Safety Snapshot
          </Text>
          <View className="mt-3 flex-row gap-3">
            <View className="flex-1 rounded-2xl bg-emerald-50 px-3 py-3">
              <Text className="text-[11px] text-emerald-700" style={{ fontFamily: 'ManropeMedium' }}>
                Last Check-in
              </Text>
              <Text className="mt-1 text-sm text-emerald-800" style={{ fontFamily: 'ManropeBold' }}>
                8:42 PM
              </Text>
            </View>
            <View className="flex-1 rounded-2xl bg-rose-50 px-3 py-3">
              <Text className="text-[11px] text-rose-700" style={{ fontFamily: 'ManropeMedium' }}>
                Watch Over Me
              </Text>
              <Text className="mt-1 text-sm text-rose-800" style={{ fontFamily: 'ManropeBold' }}>
                Off
              </Text>
            </View>
          </View>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}
