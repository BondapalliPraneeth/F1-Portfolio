import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Quality = 'high' | 'medium' | 'low';
export type QualitySetting = Quality | 'auto';

export type QualityProfile = {
  dpr: [number, number];
  reflections: boolean;
  shadows: boolean;
  smoke: number;
  antialias: boolean;
};

export const qualityProfiles: Record<Quality, QualityProfile> = {
  high: { dpr: [1, 2], reflections: true, shadows: true, smoke: 8, antialias: true },
  medium: { dpr: [1, 1.5], reflections: false, shadows: true, smoke: 5, antialias: true },
  low: { dpr: [0.75, 1], reflections: false, shadows: false, smoke: 0, antialias: false },
};

/** Detects WebGL support once. */
export function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Best guess of device capability. */
export function detectQuality(): Quality {
  if (typeof window === 'undefined') return 'medium';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent) || window.innerWidth < 768;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  if (mobile || cores <= 4 || memory <= 4) return 'low';
  if (cores >= 8 && memory >= 8 && window.innerWidth >= 1280) return 'high';
  return 'medium';
}

const STORAGE_KEY = 'pb-quality';

function readStored(): QualitySetting {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'high' || v === 'medium' || v === 'low' || v === 'auto') return v;
  } catch {
    /* storage unavailable */
  }
  return 'auto';
}

type Ctx = {
  setting: QualitySetting;
  quality: Quality;
  profile: QualityProfile;
  webgl: boolean;
  setSetting: (q: QualitySetting) => void;
};

const QualityContext = createContext<Ctx | null>(null);

export function QualityProvider({ children }: { children: ReactNode }) {
  const [setting, setSettingState] = useState<QualitySetting>(readStored);
  const [webgl] = useState(detectWebGL);
  const [auto] = useState(detectQuality);
  const quality = setting === 'auto' ? auto : setting;

  const value = useMemo<Ctx>(
    () => ({
      setting,
      quality,
      profile: qualityProfiles[quality],
      webgl,
      setSetting: (q) => {
        setSettingState(q);
        try {
          localStorage.setItem(STORAGE_KEY, q);
        } catch {
          /* ignore */
        }
      },
    }),
    [setting, quality, webgl],
  );

  return <QualityContext.Provider value={value}>{children}</QualityContext.Provider>;
}

export function useQuality() {
  const ctx = useContext(QualityContext);
  if (!ctx) throw new Error('useQuality must be used inside QualityProvider');
  return ctx;
}
