import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  name: string;
  email: string;
  isAuthenticated: boolean;
  hasDismissedGuestAccountPrompt: boolean;
}

type UserPayload = Omit<User, 'hasDismissedGuestAccountPrompt'> & Partial<Pick<User, 'hasDismissedGuestAccountPrompt'>>;

const initialState: User = {
  id: '',
  name: '',
  email: '',
  isAuthenticated: false,
  hasDismissedGuestAccountPrompt: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserPayload>) => {
      return {
        ...action.payload,
        hasDismissedGuestAccountPrompt:
          action.payload.hasDismissedGuestAccountPrompt ?? state.hasDismissedGuestAccountPrompt,
      };
    },
    dismissGuestAccountPrompt: (state) => {
      state.hasDismissedGuestAccountPrompt = true;
    },
    logout: () => initialState,
  },
});

export const { dismissGuestAccountPrompt, setUser, logout } = userSlice.actions;
export default userSlice.reducer;
