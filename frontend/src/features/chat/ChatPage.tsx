import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectUser } from '../users/usersSlice';
import {
  addMessage,
  deleteMessageFromState,
  selectMessages,
  selectOnlineUsers,
  selectSelectedRecipient,
  setMessages,
  setOnlineUsers,
  setSelectedRecipient,
} from './chatSlice';
import type { ChatMessage, OnlineUser } from '../../types';

const ChatPage = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const messages = useAppSelector(selectMessages);
  const onlineUsers = useAppSelector(selectOnlineUsers);
  const selectedRecipient = useAppSelector(selectSelectedRecipient);

  const socketRef = useRef<WebSocket | null>(null);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    if (!user) {
      return;
    }

    const socket = new WebSocket('ws://localhost:7000');
    socketRef.current = socket;

    socket.onopen = () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          type: 'LOGIN',
          payload: user.token,
        }));
      }
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'LAST_MESSAGES') {
        dispatch(setMessages(data.payload));
      }

      if (data.type === 'NEW_MESSAGE') {
        dispatch(addMessage(data.payload));
      }

      if (data.type === 'ONLINE_USERS') {
        dispatch(setOnlineUsers(data.payload));
      }

      if (data.type === 'MESSAGE_DELETED') {
        dispatch(deleteMessageFromState(data.payload.messageId));
      }
    };

    socket.onclose = () => {
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };

    return () => {
      if (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ) {
        socket.close();
      }

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [dispatch, user]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!socketRef.current) {
      return;
    }

    if (socketRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    if (!messageText.trim()) {
      return;
    }

    socketRef.current.send(JSON.stringify({
      type: 'SEND_MESSAGE',
      payload: {
        text: messageText,
        recipient: selectedRecipient ? selectedRecipient.userId : null,
      },
    }));

    setMessageText('');
  };

  const onChooseRecipient = (recipient: OnlineUser | null) => {
    dispatch(setSelectedRecipient(recipient));
  };

  const onDeleteMessage = (messageId: string) => {
    if (!socketRef.current) {
      return;
    }

    if (socketRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    socketRef.current.send(JSON.stringify({
      type: 'DELETE_MESSAGE',
      payload: {
        messageId,
      },
    }));
  };

  const renderMessage = (message: ChatMessage) => {
    const isOwn = message.user._id === user?._id;
    const isPrivate = message.isPrivate;

    return (
      <div
        key={message._id}
        style={{
          border: '1px solid #ccc',
          marginBottom: '10px',
          padding: '8px',
          background: isPrivate ? '#fff7d6' : '#fff',
        }}
      >
        <div>
          <strong>{message.user.displayName}</strong>: {message.text}
        </div>

        {isPrivate && message.recipient && (
          <div style={{fontSize: '12px'}}>
            private to: {message.recipient.displayName}
          </div>
        )}

        {user?.role === 'moderator' && !isOwn && (
          <button onClick={() => onDeleteMessage(message._id)} style={{marginTop: '5px'}}>
            Delete
          </button>
        )}
      </div>
    );
  };

  return (
    <div style={{display: 'flex', gap: '20px', marginTop: '20px'}}>
      <div style={{width: '250px', border: '1px solid black', padding: '10px'}}>
        <h3>Online users</h3>

        <button onClick={() => onChooseRecipient(null)} style={{marginBottom: '10px'}}>
          Common chat
        </button>

        {onlineUsers.map((onlineUser) => (
          <div key={onlineUser.userId} style={{marginBottom: '8px'}}>
            <button onClick={() => onChooseRecipient(onlineUser)}>
              {onlineUser.displayName} {onlineUser.role === 'moderator' ? '(moderator)' : ''}
            </button>
          </div>
        ))}
      </div>

      <div style={{flexGrow: 1, border: '1px solid black', padding: '10px'}}>
        <h3>
          Chat room {selectedRecipient ? `(private: ${selectedRecipient.displayName})` : '(common)'}
        </h3>

        <div
          style={{
            height: '400px',
            overflowY: 'auto',
            border: '1px solid #ccc',
            padding: '10px',
            marginBottom: '10px',
          }}
        >
          {messages.map(renderMessage)}
        </div>

        <form onSubmit={onSubmit} style={{display: 'flex', gap: '10px'}}>
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Enter message"
            style={{flexGrow: 1}}
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;