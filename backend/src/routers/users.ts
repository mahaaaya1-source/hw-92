import express from 'express';
import User from '../models/User';
import auth from '../middleware/auth';
import { RequestWithUser } from '../types';

const usersRouter = express.Router();

usersRouter.post('/register', async (req, res, next) => {
  try {
    const {username, password, displayName} = req.body;

    const existingUser = await User.findOne({username});

    if (existingUser) {
      return res.status(400).send({error: 'Username already exists'});
    }

    const user = new User({
      username,
      password,
      displayName,
      token: '',
      role: 'user',
    });

    user.generateToken();
    await user.save();

    return res.send(user);
  } catch (e) {
    next(e);
  }
});

usersRouter.post('/sessions', async (req, res, next) => {
  try {
    const {username, password} = req.body;

    const user = await User.findOne({username});

    if (!user) {
      return res.status(400).send({error: 'Username not found'});
    }

    const isMatch = await user.checkPassword(password);

    if (!isMatch) {
      return res.status(400).send({error: 'Password is wrong'});
    }

    user.generateToken();
    await user.save();

    return res.send(user);
  } catch (e) {
    next(e);
  }
});

usersRouter.delete('/sessions', auth, async (req: RequestWithUser, res, next) => {
  try {
    const user = req.user!;

    user.generateToken();
    await user.save();

    return res.send({message: 'Logged out'});
  } catch (e) {
    next(e);
  }
});

usersRouter.get('/me', auth, async (req: RequestWithUser, res) => {
  return res.send(req.user);
});

export default usersRouter;