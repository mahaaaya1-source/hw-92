import { configureStore } from '@reduxjs/toolkit';
import usersReducer from '../features/users/usersSlice';
import chatReducer from '../features/chat/chatSlice';
import type { User } from '../types';

const loadUser = (): User | null => {
  const storedUser = localStorage.getItem('user');

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as User;
  } catch {
    return null;
  }
};

export const store = configureStore({
  reducer: {
    users: usersReducer,
    chat: chatReducer,
  },
  preloadedState: {
    users: {
      user: loadUser(),
      registerLoading: false,
      loginLoading: false,
      logoutLoading: false,
    },
  },
});

store.subscribe(() => {
  const user = store.getState().users.user;

  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('user');
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;