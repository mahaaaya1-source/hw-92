import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { loginUser } from './usersThunks';
import { selectLoginLoading } from './usersSlice';
import type { LoginMutation } from '../../types';

const Login = () => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectLoginLoading);

  const [form, setForm] = useState<LoginMutation>({
    username: '',
    password: '',
  });

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatch(loginUser(form));
  };

  return (
    <form onSubmit={onSubmit} style={{display: 'flex', flexDirection: 'column', gap: '10px', width: '300px'}}>
      <h2>Login</h2>
      <input
        type="text"
        name="username"
        placeholder="Username"
        value={form.username}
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
        Sign in
      </button>
    </form>
  );
};

export default Login;