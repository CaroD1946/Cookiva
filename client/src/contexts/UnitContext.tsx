import { createContext, useContext, useState, ReactNode } from 'react';
import type { UnitSystem } from '@/lib/units';

const UNIT_STORAGE_KEY = 'cookai:unit_system';

interface UnitContextValue {
  unitSystem: UnitSystem;
  setUnitSystem: (system: UnitSystem) => void;
}

const UnitContext = createContext<UnitContextValue | undefined>(undefined);

function readInitialUnitSystem(): UnitSystem {
  if (typeof window === 'undefined') return 'original';
  try {
    const saved = localStorage.getItem(UNIT_STORAGE_KEY);
    if (saved === 'original' || saved === 'metric' || saved === 'imperial') {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'original';
}

export function UnitProvider({ children }: { children: ReactNode }) {
  const [unitSystem, setUnitSystemState] = useState<UnitSystem>(readInitialUnitSystem);

  function setUnitSystem(system: UnitSystem) {
    setUnitSystemState(system);
    try {
      localStorage.setItem(UNIT_STORAGE_KEY, system);
    } catch {
      // ignore storage errors
    }
  }

  return (
    <UnitContext.Provider value={{ unitSystem, setUnitSystem }}>
      {children}
    </UnitContext.Provider>
  );
}

export function useUnitSystem() {
  const ctx = useContext(UnitContext);
  if (!ctx) {
    throw new Error('useUnitSystem must be used within UnitProvider');
  }
  return ctx;
}
