import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_SITE_SETTINGS } from '../data/demoData';
import { isSupabaseConfigured } from '../lib/supabase';
import { fetchSiteSettings } from '../services/dataService';
import { SiteSettings } from '../types/database';

interface SiteContextValue {
  settings: SiteSettings;
  isDemoMode: boolean;
  refreshSettings: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEMO_SITE_SETTINGS);

  async function refreshSettings() {
    try {
      const loaded = await fetchSiteSettings();
      setSettings(loaded);
    } catch {
      // Gunakan default bila gagal memuat
    }
  }

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SiteContext.Provider
      value={{
        settings,
        isDemoMode: !isSupabaseConfigured,
        refreshSettings,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}