import { useState } from 'react';

import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';

import { useAuth } from '@/providers/AuthProvider';

type AuthMode = 'signin' | 'signup';

type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  familyCode?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FAMILY_CODE_REGEX = /^[A-Z0-9-]{4,32}$/;

function validateAuthForm(input: {
  mode: AuthMode;
  fullName: string;
  email: string;
  password: string;
  familyCode: string;
}) {
  const errors: FieldErrors = {};

  if (!input.email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(input.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.password) {
    errors.password = 'Password is required.';
  } else if (input.mode === 'signup' && input.password.length < 8) {
    errors.password = 'Use at least 8 characters for a stronger password.';
  }

  if (input.mode === 'signup') {
    if (!input.fullName) {
      errors.fullName = 'Full name is required.';
    } else if (input.fullName.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!input.familyCode) {
      errors.familyCode = 'Family code is required.';
    } else if (!FAMILY_CODE_REGEX.test(input.familyCode)) {
      errors.familyCode = 'Family code can include A-Z, numbers, and hyphens only.';
    }
  }

  return errors;
}

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [familyCode, setFamilyCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedFullName = fullName.trim();
    const normalizedFamilyCode = familyCode.trim().toUpperCase();

    const errors = validateAuthForm({
      mode,
      fullName: normalizedFullName,
      email: normalizedEmail,
      password,
      familyCode: normalizedFamilyCode,
    });

    setFieldErrors(errors);
    setFormError(null);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setBusy(true);

      if (mode === 'signin') {
        await signIn(normalizedEmail, password);
        router.replace('/(tabs)');
      } else {
        await signUp({
          email: normalizedEmail,
          password,
          fullName: normalizedFullName,
          familyCode: normalizedFamilyCode,
        });
        router.replace('/(tabs)');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed.';
      setFormError(message);
    } finally {
      setBusy(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setFieldErrors({});
    setFormError(null);
  };

  return (
    <LinearGradient colors={['#FFF9F2', '#EFFAF8', '#EAF4FF']} className="flex-1 justify-center px-6">
      <View className="rounded-3xl border border-slate-200 bg-white/95 p-5 shadow-sm shadow-sky-200/70">
        <Text className="text-sm text-[#2F6E7F]" style={{ fontFamily: 'ManropeMedium' }}>
          KinKeep Family Hub
        </Text>
        <Text className="mt-1 text-3xl text-[#17314A]" style={{ fontFamily: 'SoraBold' }}>
          {mode === 'signin' ? 'Welcome back' : 'Create family access'}
        </Text>

        <View className="mt-5 gap-3">
          {mode === 'signup' ? (
            <View>
              <TextInput
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  if (fieldErrors.fullName) {
                    setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                  }
                }}
                placeholder="Full name"
                placeholderTextColor="#95A3B8"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[#1D3148]"
                style={{ fontFamily: 'ManropeMedium' }}
              />
              {fieldErrors.fullName ? (
                <Text className="mt-1 text-xs text-rose-600" style={{ fontFamily: 'ManropeMedium' }}>
                  {fieldErrors.fullName}
                </Text>
              ) : null}
            </View>
          ) : null}

          <View>
            <TextInput
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor="#95A3B8"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[#1D3148]"
              style={{ fontFamily: 'ManropeMedium' }}
            />
            {fieldErrors.email ? (
              <Text className="mt-1 text-xs text-rose-600" style={{ fontFamily: 'ManropeMedium' }}>
                {fieldErrors.email}
              </Text>
            ) : null}
          </View>

          <View>
            <TextInput
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Password"
              secureTextEntry
              placeholderTextColor="#95A3B8"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[#1D3148]"
              style={{ fontFamily: 'ManropeMedium' }}
            />
            {fieldErrors.password ? (
              <Text className="mt-1 text-xs text-rose-600" style={{ fontFamily: 'ManropeMedium' }}>
                {fieldErrors.password}
              </Text>
            ) : null}
          </View>

          {mode === 'signup' ? (
            <View>
              <TextInput
                value={familyCode}
                onChangeText={(value) => {
                  setFamilyCode(value);
                  if (fieldErrors.familyCode) {
                    setFieldErrors((prev) => ({ ...prev, familyCode: undefined }));
                  }
                }}
                placeholder="Family code"
                autoCapitalize="characters"
                placeholderTextColor="#95A3B8"
                className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[#1D3148]"
                style={{ fontFamily: 'ManropeMedium' }}
              />
              {fieldErrors.familyCode ? (
                <Text className="mt-1 text-xs text-rose-600" style={{ fontFamily: 'ManropeMedium' }}>
                  {fieldErrors.familyCode}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        {formError ? (
          <Text className="mt-4 text-sm text-rose-600" style={{ fontFamily: 'ManropeMedium' }}>
            {formError}
          </Text>
        ) : null}

        <Pressable
          onPress={submit}
          disabled={busy}
          className="mt-5 rounded-2xl bg-[#60D3C6] px-4 py-3 active:bg-[#52C6B9] disabled:opacity-60">
          {busy ? (
            <ActivityIndicator color="#12414A" />
          ) : (
            <Text className="text-center text-sm text-[#103B43]" style={{ fontFamily: 'ManropeBold' }}>
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={toggleMode}
          className="mt-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <Text className="text-center text-sm text-[#2B5B79]" style={{ fontFamily: 'ManropeMedium' }}>
            {mode === 'signin' ? 'Need an account? Sign up' : 'Already registered? Sign in'}
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}