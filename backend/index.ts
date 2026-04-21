import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import config from './src/config';
import usersRouter from './src/routers/users';
import User from './src/models/User';
import Message from './src/models/Message';

interface ActiveConnection {
  socket: WebSocket;
  userId: string;
  username: string;
  displayName: string;
  role: 'user' | 'moderator';
}

interface LoginMessage {
  type: 'LOGIN';
  payload: string;
}

interface ChatMessage {
  type: 'SEND_MESSAGE';
  payload: {
    text: string;
    recipient?: string | null;
  };
}

interface DeleteMessage {
  type: 'DELETE_MESSAGE';
  payload: {
    messageId: string;
  };
}

type IncomingMessageType = LoginMessage | ChatMessage | DeleteMessage;

const app = express();
app.use(cors());
app.use(express.json());

app.use('/users', usersRouter);

const server = app.listen(config.port, async () => {
  await mongoose.connect(config.mongo);
  console.log(`Server started on ${config.port}`);
});

const wss = new WebSocketServer({server});

const activeConnections: ActiveConnection[] = [];

const sendToConnection = (socket: WebSocket, data: unknown) => {
  socket.send(JSON.stringify(data));
};

const broadcast = (data: unknown) => {
  activeConnections.forEach((connection) => {
    sendToConnection(connection.socket, data);
  });
};

const broadcastOnlineUsers = () => {
  const users = activeConnections.map((connection) => ({
    userId: connection.userId,
    username: connection.username,
    displayName: connection.displayName,
    role: connection.role,
  }));

  broadcast({
    type: 'ONLINE_USERS',
    payload: users,
  });
};

const getLastMessagesForUser = async (userId: string) => {
  const messages = await Message.find({
    $or: [
      {isPrivate: false},
      {recipient: new mongoose.Types.ObjectId(userId)},
      {user: new mongoose.Types.ObjectId(userId)},
    ],
  })
    .sort({createdAt: -1})
    .limit(30)
    .populate('user', 'displayName username role')
    .populate('recipient', 'displayName username')
    .lean();

  return messages.reverse();
};

wss.on('connection', (socket) => {
  let currentConnection: ActiveConnection | null = null;

  socket.on('message', async (rawMessage) => {
    try {
      const parsedMessage: IncomingMessageType = JSON.parse(rawMessage.toString());

      if (parsedMessage.type === 'LOGIN') {
        const token = parsedMessage.payload;
        const user = await User.findOne({token});

        if (!user) {
          sendToConnection(socket, {
            type: 'ERROR',
            payload: 'Wrong token',
          });
          socket.close();
          return;
        }

        const exists = activeConnections.find((connection) => connection.userId === user._id.toString());

        if (!exists) {
          currentConnection = {
            socket,
            userId: user._id.toString(),
            username: user.username,
            displayName: user.displayName,
            role: user.role,
          };

          activeConnections.push(currentConnection);
        } else {
          currentConnection = exists;
          exists.socket = socket;
        }

        const messages = await getLastMessagesForUser(user._id.toString());

        sendToConnection(socket, {
          type: 'LAST_MESSAGES',
          payload: messages,
        });

        broadcastOnlineUsers();
      }

      if (parsedMessage.type === 'SEND_MESSAGE') {
        if (!currentConnection) {
          sendToConnection(socket, {
            type: 'ERROR',
            payload: 'Unauthorized',
          });
          return;
        }

        const text = parsedMessage.payload.text.trim();
        const recipient = parsedMessage.payload.recipient || null;

        if (!text) {
          return;
        }

        const message = new Message({
          user: currentConnection.userId,
          text,
          recipient,
          isPrivate: Boolean(recipient),
        });

        await message.save();

        const populatedMessage = await Message.findById(message._id)
          .populate('user', 'displayName username role')
          .populate('recipient', 'displayName username')
          .lean();

        activeConnections.forEach((connection) => {
          const senderId = currentConnection!.userId;
          const recipientId = recipient;

          const canSee =
            !recipientId ||
            connection.userId === senderId ||
            connection.userId === recipientId;

          if (canSee) {
            sendToConnection(connection.socket, {
              type: 'NEW_MESSAGE',
              payload: populatedMessage,
            });
          }
        });
      }

      if (parsedMessage.type === 'DELETE_MESSAGE') {
        if (!currentConnection) {
          sendToConnection(socket, {
            type: 'ERROR',
            payload: 'Unauthorized',
          });
          return;
        }

        if (currentConnection.role !== 'moderator') {
          sendToConnection(socket, {
            type: 'ERROR',
            payload: 'Forbidden',
          });
          return;
        }

        const {messageId} = parsedMessage.payload;

        await Message.findByIdAndDelete(messageId);

        broadcast({
          type: 'MESSAGE_DELETED',
          payload: {
            messageId,
          },
        });
      }
    } catch (e) {
      console.error(e);
    }
  });

  socket.on('close', () => {
    if (!currentConnection) {
      return;
    }

    const index = activeConnections.findIndex(
      (connection) => connection.userId === currentConnection!.userId,
    );

    if (index !== -1) {
      activeConnections.splice(index, 1);
    }

    broadcastOnlineUsers();
  });
});     