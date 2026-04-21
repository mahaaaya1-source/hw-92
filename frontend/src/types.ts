export interface User {
    _id: string;
    username: string;
    displayName: string;
    token: string;
    role: 'user' | 'moderator';
  }
  
  export interface RegisterMutation {
    username: string;
    password: string;
    displayName: string;
  }
  
  export interface LoginMutation {
    username: string;
    password: string;
  }
  
  export interface OnlineUser {
    userId: string;
    username: string;
    displayName: string;
    role: 'user' | 'moderator';
  }
  
  export interface MessageUser {
    _id: string;
    username: string;
    displayName: string;
    role?: 'user' | 'moderator';
  }
  
  export interface MessageRecipient {
    _id: string;
    username: string;
    displayName: string;
  }
  
  export interface ChatMessage {
    _id: string;
    user: MessageUser;
    text: string;
    recipient?: MessageRecipient | null;
    isPrivate: boolean;
    createdAt: string;
  }