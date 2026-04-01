import { create } from 'zustand';

interface SelectionState {
  selectedSatelliteId: string | null;
  selectedDebrisId: string | null;
  viewMode: '3D' | '2D';
  setSelectedSatellite: (id: string | null) => void;
  setSelectedDebris: (id: string | null) => void;
  setViewMode: (mode: '3D' | '2D') => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedSatelliteId: null,
  selectedDebrisId: null,
  viewMode: '3D',
  setSelectedSatellite: (id) => set({ selectedSatelliteId: id }),
  setSelectedDebris: (id) => set({ selectedDebrisId: id }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));
