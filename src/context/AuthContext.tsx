import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AdminUser } from '../types/database';

interface AuthContextValue {
  adminUser: AdminUser | null;
  loading: boolean;
  isDemoAuth: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const DEMO_AUTH_KEY = 'manajemen_insight_demo_admin_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      const client = supabase;
      if (isSupabaseConfigured && client) {
        const {
          data: { session },
        } = await client.auth.getSession();

        if (session?.user) {
          const { data: adminProfile } = await client
            .from('admin_users')
            .select('user_id, email, full_name, role')
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (active && adminProfile) {
            setAdminUser(adminProfile as AdminUser);
          }
        }
        if (active) setLoading(false);

        client.auth.onAuthStateChange(async (_event, nextSession) => {
          if (!nextSession?.user) {
            setAdminUser(null);
            return;
          }
          const { data: profile } = await client
            .from('admin_users')
            .select('user_id, email, full_name, role')
            .eq('user_id', nextSession.user.id)
            .maybeSingle();
          setAdminUser((profile as AdminUser) ?? null);
        });
      } else {
        const saved = sessionStorage.getItem(DEMO_AUTH_KEY);
        if (saved && active) {
          setAdminUser(JSON.parse(saved) as AdminUser);
        }
        if (active) setLoading(false);
      }
    }

    initAuth();
    return () => {
      active = false;
    };
  }, []);

  async function signIn(email: string, password: string) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase belum dikonfigurasi. Gunakan Mode Demo atau isi environment variable.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Email atau kata sandi tidak valid.');
    if (!data.user) throw new Error('Autentikasi gagal.');

    const { data: adminProfile, error: roleError } = await supabase
      .from('admin_users')
      .select('user_id, email, full_name, role')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (roleError || !adminProfile) {
      await supabase.auth.signOut();
      throw new Error('Akun ini tidak memiliki hak akses pengurus Departemen Keilmuan.');
    }

    setAdminUser(adminProfile as AdminUser);
  }

  function signInDemo() {
    if (isSupabaseConfigured) return;
    const demoAdmin: AdminUser = {
      user_id: 'demo-admin',
      email: 'admin.demo@manajemen-insight.local',
      full_name: 'Pengurus Keilmuan (Mode Demo)',
      role: 'super_admin',
    };
    sessionStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(demoAdmin));
    setAdminUser(demoAdmin);
  }

  async function signOut() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      sessionStorage.removeItem(DEMO_AUTH_KEY);
    }
    setAdminUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        adminUser,
        loading,
        isDemoAuth: !isSupabaseConfigured,
        signIn,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
