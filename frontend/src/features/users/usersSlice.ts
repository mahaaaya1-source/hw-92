import { createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { User } from '../../types';
import { loginUser, logoutUser, registerUser } from './usersThunks';

interface UsersState {
  user: User | null;
  registerLoading: boolean;
  loginLoading: boolean;
  logoutLoading: boolean;
}

const initialState: UsersState = {
  user: null,
  registerLoading: false,
  loginLoading: false,
  logoutLoading: false,
};

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearUser: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(registerUser.pending, (state) => {
      state.registerLoading = true;
    });
    builder.addCase(registerUser.fulfilled, (state, {payload}) => {
      state.registerLoading = false;
      state.user = payload;
    });
    builder.addCase(registerUser.rejected, (state) => {
      state.registerLoading = false;
    });

    builder.addCase(loginUser.pending, (state) => {
      state.loginLoading = true;
    });
    builder.addCase(loginUser.fulfilled, (state, {payload}) => {
      state.loginLoading = false;
      state.user = payload;
    });
    builder.addCase(loginUser.rejected, (state) => {
      state.loginLoading = false;
    });

    builder.addCase(logoutUser.pending, (state) => {
      state.logoutLoading = true;
    });
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.logoutLoading = false;
      state.user = null;
    });
    builder.addCase(logoutUser.rejected, (state) => {
      state.logoutLoading = false;
      state.user = null;
    });
  },
});

export const {clearUser} = usersSlice.actions;

export const selectUser = (state: RootState) => state.users.user;
export const selectRegisterLoading = (state: RootState) => state.users.registerLoading;
export const selectLoginLoading = (state: RootState) => state.users.loginLoading;
export const selectLogoutLoading = (state: RootState) => state.users.logoutLoading;

export default usersSlice.reducer;