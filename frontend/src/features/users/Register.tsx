import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { registerUser } from './usersThunks';
import { selectRegisterLoading } from './usersSlice';
import type{ RegisterMutation } from '../../types';

const Register = () => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectRegisterLoading);

  const [form, setForm] = useState<RegisterMutation>({
    username: '',
    password: '',
    displayName: '',
  });

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatch(registerUser(form));
  };

  return (
    <form onSubmit={onSubmit} style={{display: 'flex', flexDirection: 'column', gap: '10px', width: '300px'}}>
      <h2>Register</h2>
      <input
        type="text"
        name="username"
        placeholder="Username"
        value={form.username}
        onChange={onChange}
        required
      />
      <input
        type="text"
        name="displayName"
        placeholder="Display name"
        value={form.displayName}
        onChange={onChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={form.password}
        onChange={onChange}
        required
      />
      <button type="submit" disabled={loading}>
        Sign up
      </button>
    </form>
  );
};

export default Register;