import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type DoseUnit = 'mg' | 'mcg' | 'IU' | 'units';
export type DoseRoute = 'subcutaneous' | 'intramuscular' | 'oral' | 'other';
export type DoseStatus = 'taken' | 'skipped';

export interface DoseLog {
  id: string;
  protocolId: string;
  date: string;
  amount: number;
  unit: DoseUnit;
  status: DoseStatus;
  injectionSite: string;
  notes: string;
  sideEffects: string;
}

export interface Protocol {
  id: string;
  compound: string;
  goal: string;
  doseAmount: number;
  doseUnit: DoseUnit;
  doseMg?: number;
  vialStrengthMg?: number;
  bacWaterMl?: number;
  route: DoseRoute;
  frequency: string;
  halfLifeHours: number;
  startDate: string;
  endDate?: string;
  reminderTime: string;
  isActive: boolean;
}

interface ProtocolState {
  protocols: Protocol[];
  doseLogs: DoseLog[];
}

const initialState: ProtocolState = {
  protocols: [],
  doseLogs: [],
};

const protocolSlice = createSlice({
  name: 'protocol',
  initialState,
  reducers: {
    addProtocol: (state, action: PayloadAction<Protocol>) => {
      state.protocols.push(action.payload);
    },
    updateProtocol: (state, action: PayloadAction<Protocol>) => {
      const index = state.protocols.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.protocols[index] = action.payload;
      }
    },
    logDose: (state, action: PayloadAction<DoseLog>) => {
      state.doseLogs.push(action.payload);
    },
    toggleProtocolStatus: (state, action: PayloadAction<string>) => {
      const protocol = state.protocols.find(item => item.id === action.payload);
      if (protocol) {
        protocol.isActive = !protocol.isActive;
      }
    },
  },
});

export const { addProtocol, updateProtocol, logDose, toggleProtocolStatus } = protocolSlice.actions;
export default protocolSlice.reducer;
