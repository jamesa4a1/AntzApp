import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

const nextSteps = [
  'Supabase Auth + family-code access gate implemented',
  'Family-scoped RLS policies prepared in supabase/schema.sql',
  'Vault document upload wired to Supabase Storage bucket',
  'Realtime inventory sync + low-stock local alerts enabled',
  'Location check-in, watch timeout, and panic event flow live',
];

export default function ModalScreen() {
  return (
    <LinearGradient colors={['#041425', '#0E2039']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 34 }}>
        <Text className="text-2xl text-white" style={{ fontFamily: 'SoraBold' }}>
          KinKeep Build Plan
        </Text>
        <Text className="mt-2 text-sm text-cyan-100/80" style={{ fontFamily: 'ManropeMedium' }}>
          Immediate implementation checklist
        </Text>

        <View className="mt-6 gap-3">
          {nextSteps.map((step, index) => (
            <View key={step} className="rounded-2xl border border-white/20 bg-white/10 px-3 py-3">
              <Text className="text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
                {index + 1}. {step}
              </Text>
            </View>
          ))}
        </View>

        <Link href="/" className="mt-6 rounded-2xl border border-cyan-100/30 bg-cyan-100/10 px-4 py-3">
          <Text className="text-center text-sm text-cyan-50" style={{ fontFamily: 'ManropeBold' }}>
            Back to Dashboard
          </Text>
        </Link>
      </ScrollView>
    </LinearGradient>
  );
}
