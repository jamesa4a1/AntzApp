import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from 'react';

import { Session, User } from '@supabase/supabase-js';

import { hasValidSupabaseConfig, supabase } from '@/lib/supabase';
import type { Profile } from '@/types/domain';

type SignUpInput = {
  email: string;
  password: string;
  fullName: string;
  familyCode: string;
};

type AuthContextValue = {
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  familyCode: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const configuredFamilyCode = process.env.EXPO_PUBLIC_FAMILY_CODE?.trim().toUpperCase() || null;

function buildMockSession(email: string, fullName?: string): Session {
  const now = new Date().toISOString();
  const safeEmail = email.toLowerCase();

  const mockUser = {
    id: `demo-${safeEmail}`,
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { full_name: fullName ?? null },
    aud: 'authenticated',
    created_at: now,
    updated_at: now,
    role: 'authenticated',
    email: safeEmail,
    phone: '',
    confirmed_at: now,
    email_confirmed_at: now,
    last_sign_in_at: now,
    identities: [],
    is_anonymous: false,
  } as User;

  return {
    access_token: 'demo-access-token',
    refresh_token: 'demo-refresh-token',
    expires_in: 3600,
    token_type: 'bearer',
    user: mockUser,
  } as Session;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, family_code, role')
      .eq('id', userId)
      .single();

    if (error) {
      throw error;
    }

    const castedProfile = data as Profile;

    if (configuredFamilyCode && castedProfile.family_code !== configuredFamilyCode) {
      await supabase.auth.signOut();
      throw new Error('This account is not part of the configured KinKeep family.');
    }

    setProfile(castedProfile);
  };

  useEffect(() => {
    let active = true;

    const boot = async () => {
      if (!hasValidSupabaseConfig) {
        if (active) {
          setSession(null);
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      if (!active) return;

      setSession(currentSession);

      if (currentSession?.user) {
        try {
          await loadProfile(currentSession.user.id);
        } catch {
          setProfile(null);
        }
      }

      if (active) {
        setLoading(false);
      }
    };

    boot();

    if (!hasValidSupabaseConfig) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);

      if (nextSession?.user) {
        try {
          await loadProfile(nextSession.user.id);
        } catch {
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!hasValidSupabaseConfig) {
      const demoFamilyCode = configuredFamilyCode ?? 'KINKEEP-HOME';
      const session = buildMockSession(email);

      setSession(session);
      setProfile({
        id: session.user.id,
        full_name: null,
        family_code: demoFamilyCode,
        role: 'member',
      });
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async ({ email, password, fullName, familyCode }: SignUpInput) => {
    const normalizedFamily = familyCode.trim().toUpperCase();

    if (configuredFamilyCode && normalizedFamily !== configuredFamilyCode) {
      throw new Error('Family code mismatch.');
    }

    if (!hasValidSupabaseConfig) {
      const session = buildMockSession(email, fullName);

      setSession(session);
      setProfile({
        id: session.user.id,
        full_name: fullName,
        family_code: normalizedFamily,
        role: 'member',
      });
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;

    const userId = data.user?.id;
    if (!userId) return;

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: fullName,
      family_code: normalizedFamily,
      role: 'member',
    });

    if (profileError) throw profileError;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (!session?.user?.id) return;
    await loadProfile(session.user.id);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      loading,
      session,
      user: session?.user ?? null,
      profile,
      familyCode: profile?.family_code ?? null,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [loading, session, profile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}