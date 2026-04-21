import mongoose from 'mongoose';

export interface IMessage {
  user: mongoose.Types.ObjectId;
  text: string;
  recipient?: mongoose.Types.ObjectId | null;
  isPrivate: boolean;
  createdAt: Date;
}

const MessageSchema = new mongoose.Schema<IMessage>({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  isPrivate: {
    type: Boolean,
    required: true,
    default: false,
  },
  createdAt: {
    type: Date,
    default: () => new Date(),
  },
});

const Message = mongoose.model<IMessage>('Message', MessageSchema);
export default Message;