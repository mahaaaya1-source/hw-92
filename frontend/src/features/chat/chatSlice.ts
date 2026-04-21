import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { ChatMessage, OnlineUser } from '../../types';

interface ChatState {
  messages: ChatMessage[];
  onlineUsers: OnlineUser[];
  selectedRecipient: OnlineUser | null;
}

const initialState: ChatState = {
  messages: [],
  onlineUsers: [],
  selectedRecipient: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.messages = action.payload;
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setOnlineUsers: (state, action: PayloadAction<OnlineUser[]>) => {
      state.onlineUsers = action.payload;
    },
    setSelectedRecipient: (state, action: PayloadAction<OnlineUser | null>) => {
      state.selectedRecipient = action.payload;
    },
    deleteMessageFromState: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter((message) => message._id !== action.payload);
    },
  },
});

export const {
  setMessages,
  addMessage,
  setOnlineUsers,
  setSelectedRecipient,
  deleteMessageFromState,
} = chatSlice.actions;

export const selectMessages = (state: RootState) => state.chat.messages;
export const selectOnlineUsers = (state: RootState) => state.chat.onlineUsers;
export const selectSelectedRecipient = (state: RootState) => state.chat.selectedRecipient;

export default chatSlice.reducer;