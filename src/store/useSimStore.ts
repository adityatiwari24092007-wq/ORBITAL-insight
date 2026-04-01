import { create } from 'zustand';
import { OrbitalObject, ConjunctionDataMessage } from '../physics';

interface SimState {
  timestamp: string;
  satellites: OrbitalObject[];
  debris: any[]; // compressed format [id, lat, lon, alt] or just objects
  activeCDMs: ConjunctionDataMessage[];
  metrics: {
    totalUptime: number;
    totalFuelConsumed_kg: number;
    collisionsAvoided: number;
    activeSatellites: number;
    eolSatellites: number;
  };
  isConnected: boolean;
  isSimulating: boolean;
  timeScale: number;
  updateState: (data: Partial<SimState>) => void;
  setConnected: (status: boolean) => void;
}

export const useSimStore = create<SimState>((set) => ({
  timestamp: new Date().toISOString(),
  satellites: [],
  debris: [],
  activeCDMs: [],
  metrics: {
    totalUptime: 0,
    totalFuelConsumed_kg: 0,
    collisionsAvoided: 0,
    activeSatellites: 0,
    eolSatellites: 0,
  },
  isConnected: false,
  isSimulating: false,
  timeScale: 10,
  updateState: (data) => set((state) => ({ ...state, ...data })),
  setConnected: (status) => set({ isConnected: status }),
}));
