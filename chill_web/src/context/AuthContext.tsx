import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isVip: boolean;
  deviceId: string;
  sessionKicked: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Generate or retrieve unique device ID
function getOrCreateDeviceId(): string {
  let id = localStorage.getItem('chill_device_id');
  if (!id) {
    id = 'dev_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now().toString(36);
    localStorage.setItem('chill_device_id', id);
  }
  return id;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isVip, setIsVip] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionKicked, setSessionKicked] = useState(false);
  const [deviceId] = useState<string>(getOrCreateDeviceId());

  // Enforce Single Device Login
  const syncAndEnforceDeviceSession = async (userId: string) => {
    try {
      const currentDevId = getOrCreateDeviceId();

      // 1. Fetch profile & active device id
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (prof) {
        // If logged in on another device and active_device_id exists and differs
        if (prof.active_device_id && prof.active_device_id !== currentDevId) {
          console.warn('[Single Device] Akun telah login di perangkat lain. Melakukan logout sesi ini.');
          setSessionKicked(true);
          await supabase.auth.signOut();
          setUser(null);
          setSession(null);
          setProfile(null);
          setIsVip(false);
          return;
        }

        // Register this device as the active device
        await supabase
          .from('profiles')
          .update({
            active_device_id: currentDevId,
            last_active_at: new Date().toISOString(),
          })
          .eq('id', userId);
      }
    } catch (e) {
      console.error('Error enforcing single device session:', e);
    }
  };

  const fetchProfile = async (userId: string) => {
    try {
      // 1. Fetch profile
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      // 2. Check active subscription
      const { data: subs } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .limit(1);

      const hasActiveVip = subs && subs.length > 0;
      setIsVip(Boolean(hasActiveVip));

      if (prof) {
        setProfile({
          id: prof.id,
          email: prof.email || user?.email || '',
          full_name: prof.full_name || 'Penggemar Film',
          avatar_url: prof.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          is_vip: hasActiveVip,
        });
      }

      await syncAndEnforceDeviceSession(userId);
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setIsVip(false);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    setSessionKicked(false);
    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && data.user) {
      const currentDevId = getOrCreateDeviceId();
      // Register device upon sign-in immediately
      await supabase
        .from('profiles')
        .update({
          active_device_id: currentDevId,
          last_active_at: new Date().toISOString(),
        })
        .eq('id', data.user.id);
    }
    return { error };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    setSessionKicked(false);
    const currentDevId = getOrCreateDeviceId();
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (!error && data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email: email,
        full_name: fullName,
        active_device_id: currentDevId,
        last_active_at: new Date().toISOString(),
      });
    }
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setIsVip(false);
  };

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isLoading,
        isVip,
        deviceId,
        sessionKicked,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
