import { Request } from 'express';
import { HydratedDocument } from 'mongoose';
import { IUser } from './models/User';

export interface RequestWithUser extends Request {
  user?: HydratedDocument<IUser>;
}

export interface UserPayload {
  _id: string;
  username: string;
  displayName: string;
  token: string;
  role: 'user' | 'moderator';
}