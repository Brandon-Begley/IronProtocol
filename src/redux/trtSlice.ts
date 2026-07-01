import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface TRTDose {
  id: string;
  date: string;
  dosage: number;
  unit: 'mg' | 'mcg';
  notes: string;
  frequency: 'daily' | 'weekly' | 'biweekly';
}

export interface TRTCycle {
  id: string;
  startDate: string;
  endDate?: string;
  doses: TRTDose[];
  isActive: boolean;
}

interface TRTState {
  cycles: TRTCycle[];
  currentCycleId?: string;
}

const initialState: TRTState = {
  cycles: [],
  currentCycleId: undefined,
};

const trtSlice = createSlice({
  name: 'trt',
  initialState,
  reducers: {
    addCycle: (state, action: PayloadAction<TRTCycle>) => {
      state.cycles.push(action.payload);
      state.currentCycleId = action.payload.id;
    },
    addDose: (state, action: PayloadAction<{ cycleId: string; dose: TRTDose }>) => {
      const cycle = state.cycles.find(c => c.id === action.payload.cycleId);
      if (cycle) {
        cycle.doses.push(action.payload.dose);
      }
    },
    updateDose: (state, action: PayloadAction<{ cycleId: string; doseId: string; dose: TRTDose }>) => {
      const cycle = state.cycles.find(c => c.id === action.payload.cycleId);
      if (cycle) {
        const doseIndex = cycle.doses.findIndex(d => d.id === action.payload.doseId);
        if (doseIndex !== -1) {
          cycle.doses[doseIndex] = action.payload.dose;
        }
      }
    },
    removeDose: (state, action: PayloadAction<{ cycleId: string; doseId: string }>) => {
      const cycle = state.cycles.find(c => c.id === action.payload.cycleId);
      if (cycle) {
        cycle.doses = cycle.doses.filter(d => d.id !== action.payload.doseId);
      }
    },
    endCycle: (state, action: PayloadAction<{ cycleId: string; endDate: string }>) => {
      const cycle = state.cycles.find(c => c.id === action.payload.cycleId);
      if (cycle) {
        cycle.endDate = action.payload.endDate;
        cycle.isActive = false;
      }
    },
  },
});

export const { addCycle, addDose, updateDose, removeDose, endCycle } = trtSlice.actions;
export default trtSlice.reducer;
