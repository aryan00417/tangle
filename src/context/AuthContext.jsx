import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const ensureProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) {
      setProfile(null);
      return null;
    }

    const { data: existing } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (existing) {
      setProfile(existing);
      return existing;
    }

    const fallbackNick = (authUser.email || 'paper_moth').split('@')[0].slice(0, 20);
    const { data: created } = await supabase
      .from('profiles')
      .upsert(
        {
          id: authUser.id,
          nickname: fallbackNick,
          display_name: fallbackNick,
          city_label: 'Your city',
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    setProfile(created || null);
    return created || null;
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        ensureProfile(data.session.user).finally(() => {
          if (active) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        ensureProfile(nextSession.user);
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [ensureProfile]);

  const sendEmailOtp = useCallback(async (email) => {
    if (!supabase) return { error: new Error('Supabase is not configured.') };
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/auth` : undefined;
    return supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: redirectTo
      }
    });
  }, []);

  const verifyEmailOtp = useCallback(async (email, token) => {
    if (!supabase) return { error: new Error('Supabase is not configured.') };
    return supabase.auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: 'email'
    });
  }, []);

  const signInWithPassword = useCallback(async (email, password) => {
    if (!supabase) return { error: new Error('Supabase is not configured.') };
    return supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
  }, []);

  const signUpWithPassword = useCallback(async (email, password) => {
    if (!supabase) return { error: new Error('Supabase is not configured.') };
    return supabase.auth.signUp({
      email: email.trim(),
      password
    });
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfileRemote = useCallback(
    async (patch) => {
      if (!supabase || !user) return { error: new Error('Not signed in.') };
      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            ...patch,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'id' }
        )
        .select('*')
        .single();
      if (!error && data) setProfile(data);
      return { data, error };
    },
    [user]
  );

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      session,
      user,
      profile,
      loading,
      sendEmailOtp,
      verifyEmailOtp,
      signInWithPassword,
      signUpWithPassword,
      signOut,
      updateProfileRemote
    }),
    [
      session,
      user,
      profile,
      loading,
      sendEmailOtp,
      verifyEmailOtp,
      signInWithPassword,
      signUpWithPassword,
      signOut,
      updateProfileRemote
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
