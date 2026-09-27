import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout as logoutAction } from '../features/auth/authSlice';
import { useLogoutMutation } from '../features/auth/authApi';

export default function useAuth() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutRequest] = useLogoutMutation();

  const signOut = async () => {
    try {
      await logoutRequest().unwrap();
    } finally {
      dispatch(logoutAction());
      navigate('/login');
    }
  };

  return { user, role: user?.role, isAuthenticated, signOut };
}
