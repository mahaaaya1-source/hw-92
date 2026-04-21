import mongoose, { HydratedDocument } from 'mongoose';
import bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import { UserPayload } from '../types';

export interface IUser {
  username: string;
  password: string;
  displayName: string;
  token: string;
  role: 'user' | 'moderator';
}

interface UserMethods {
  checkPassword: (password: string) => Promise<boolean>;
  generateToken: () => void;
  toJSON: () => UserPayload;
}

type UserModel = mongoose.Model<IUser, {}, UserMethods>;

const UserSchema = new mongoose.Schema<IUser, UserModel, UserMethods>({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  token: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
    enum: ['user', 'moderator'],
    default: 'user',
  },
});

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.checkPassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

UserSchema.methods.generateToken = function () {
  this.token = nanoid();
};

UserSchema.methods.toJSON = function () {
  return {
    _id: this._id.toString(),
    username: this.username,
    displayName: this.displayName,
    token: this.token,
    role: this.role,
  };
};

const User = mongoose.model<IUser, UserModel>('User', UserSchema);
export default User;