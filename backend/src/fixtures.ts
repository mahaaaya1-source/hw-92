import mongoose from 'mongoose';
import config from './config';
import User from './models/User';
import Message from './models/Message';

const run = async () => {
  await mongoose.connect(config.mongo);

  await mongoose.connection.dropDatabase();

  const john = new User({
    username: 'john',
    password: '123',
    displayName: 'John Doe',
    token: '',
    role: 'user',
  });

  john.generateToken();

  const jack = new User({
    username: 'jack',
    password: '123',
    displayName: 'Jack Daniels',
    token: '',
    role: 'user',
  });

  jack.generateToken();

  const admin = new User({
    username: 'admin',
    password: '123',
    displayName: 'Admin',
    token: '',
    role: 'moderator',
  });

  admin.generateToken();

  await john.save();
  await jack.save();
  await admin.save();

  await Message.create(
    {
      user: john._id,
      text: 'Hello people!',
      isPrivate: false,
    },
    {
      user: jack._id,
      text: 'Hi!',
      isPrivate: false,
    },
    {
      user: admin._id,
      text: 'Welcome to the chat!',
      isPrivate: false,
    },
  );

  await mongoose.connection.close();
};

run().catch(console.error);