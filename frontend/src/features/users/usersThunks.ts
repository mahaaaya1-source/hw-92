import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosApi from '../../axiosApi';
import type { LoginMutation, RegisterMutation, User } from '../../types';
import type { RootState } from '../../app/store';

export const registerUser = createAsyncThunk<User, RegisterMutation>(
  'users/registerUser',
  async (userMutation) => {
    const response = await axiosApi.post<User>('/users/register', userMutation);
    return response.data;
  },
);

export const loginUser = createAsyncThunk<User, LoginMutation>(
  'users/loginUser',
  async (loginMutation) => {
    const response = await axiosApi.post<User>('/users/sessions', loginMutation);
    return response.data;
  },
);

export const logoutUser = createAsyncThunk<void, void, {state: RootState}>(
  'users/logoutUser',
  async (_, {getState}) => {
    const token = getState().users.user?.token;

    if (!token) {
      return;
    }

    await axiosApi.delete('/users/sessions', {
      headers: {
        Authorization: token,
      },
    });
  },
);