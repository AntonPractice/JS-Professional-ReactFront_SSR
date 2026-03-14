import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { HYDRATE } from 'next-redux-wrapper';
import { storage } from '@/utils/storage';
import type { User } from '@/types';

interface AuthState {
  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  token: typeof window !== 'undefined' ? storage.getToken() : null,
  user: typeof window !== 'undefined' ? storage.getUser() : null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ access_token: string; user: User }>) => {
      state.token = action.payload.access_token;
      state.user = action.payload.user;
      if (typeof window !== 'undefined') {
        storage.setToken(action.payload.access_token);
        storage.setUser(action.payload.user);
      }
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      if (typeof window !== 'undefined') {
        storage.clearAuth();
      }
    },
  },
  extraReducers: {
    [HYDRATE]: (state, action) => {
      // При гидратации на клиенте, сохраняем клиентский токен, если есть
      return {
        ...state,
        ...action.payload.auth,
      };
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;