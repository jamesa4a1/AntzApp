import { useState } from 'react';

import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';

import { useAuth } from '@/providers/AuthProvider';

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [familyCode, setFamilyCode] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    try {
      setBusy(true);

      if (mode === 'signin') {
        await signIn(email.trim(), password);
      } else {
        await signUp({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          familyCode: familyCode.trim(),
        });
      }

      router.replace('/(tabs)');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed.';
      Alert.alert('KinKeep', message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient colors={['#020813', '#091B31', '#0B213E']} className="flex-1 justify-center px-6">
      <View className="rounded-3xl border border-white/20 bg-white/10 p-5">
        <Text className="text-sm text-cyan-100/80" style={{ fontFamily: 'ManropeMedium' }}>
          KinKeep Family Hub
        </Text>
        <Text className="mt-1 text-3xl text-white" style={{ fontFamily: 'SoraBold' }}>
          {mode === 'signin' ? 'Welcome back' : 'Create family access'}
        </Text>

        <View className="mt-5 gap-3">
          {mode === 'signup' ? (
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full name"
              placeholderTextColor="rgba(224,242,254,0.5)"
              className="rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-white"
              style={{ fontFamily: 'ManropeMedium' }}
            />
          ) : null}

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor="rgba(224,242,254,0.5)"
            className="rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-white"
            style={{ fontFamily: 'ManropeMedium' }}
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            placeholderTextColor="rgba(224,242,254,0.5)"
            className="rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-white"
            style={{ fontFamily: 'ManropeMedium' }}
          />

          {mode === 'signup' ? (
            <TextInput
              value={familyCode}
              onChangeText={setFamilyCode}
              placeholder="Family code"
              autoCapitalize="characters"
              placeholderTextColor="rgba(224,242,254,0.5)"
              className="rounded-2xl border border-cyan-100/40 bg-cyan-100/10 px-4 py-3 text-white"
              style={{ fontFamily: 'ManropeMedium' }}
            />
          ) : null}
        </View>

        <Pressable
          onPress={submit}
          disabled={busy}
          className="mt-5 rounded-2xl bg-cyan-200/90 px-4 py-3 active:bg-cyan-200/80">
          {busy ? (
            <ActivityIndicator color="#03233B" />
          ) : (
            <Text className="text-center text-sm text-[#02253C]" style={{ fontFamily: 'ManropeBold' }}>
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          className="mt-3 rounded-2xl border border-white/25 px-4 py-3">
          <Text className="text-center text-sm text-cyan-100" style={{ fontFamily: 'ManropeMedium' }}>
            {mode === 'signin' ? 'Need an account? Sign up' : 'Already registered? Sign in'}
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}