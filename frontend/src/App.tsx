import { useAppDispatch, useAppSelector } from './app/hooks';
import { selectLogoutLoading, selectUser } from './features/users/usersSlice';
import Register from './features/users/Register';
import Login from './features/users/Login';
import { logoutUser } from './features/users/usersThunks';
import ChatPage from './features/chat/ChatPage';

const App = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const logoutLoading = useAppSelector(selectLogoutLoading);

  const onLogout = async () => {
    await dispatch(logoutUser());
  };

  if (!user) {
    return (
      <div style={{display: 'flex', gap: '50px', padding: '30px'}}>
        <Register />
        <Login />
      </div>
    );
  }

  return (
    <div style={{padding: '30px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h2>Welcome {user.displayName}!</h2>
        <button onClick={onLogout} disabled={logoutLoading}>
          Logout
        </button>
      </div>

      <ChatPage />
    </div>
  );
};

export default App;