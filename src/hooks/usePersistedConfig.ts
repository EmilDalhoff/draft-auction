import { useEffect, useState } from 'react';
import { PRESETS } from '../lib/config';
import type { Config } from '../lib/types';

const KEY = 'draft-cfg';

function load(): Config {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Config;
  } catch { /* ignorer */ }
  return structuredClone(PRESETS.hus);
}

/** Opsætningen gemmes i localStorage (kan fejle hvis billederne er for store). */
export function usePersistedConfig() {
  const [cfg, setCfg] = useState<Config>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* ignorer */ }
  }, [cfg]);
  return [cfg, setCfg] as const;
}
