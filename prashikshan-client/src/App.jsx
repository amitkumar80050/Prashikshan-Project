import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetMeQuery } from './features/auth/authApi';
import { setCredentials, logout } from './features/auth/authSlice';
import AppRoutes from './routes/AppRoutes';

function App() {
  const dispatch = useDispatch();
  const { user, accessToken } = useSelector((state) => state.auth);

  const shouldFetch = !!accessToken && !user;
  const { data, isSuccess, isError } = useGetMeQuery(undefined, { skip: !shouldFetch });

  useEffect(() => {
    if (isSuccess && data) {
      dispatch(setCredentials({ user: data, accessToken }));
    }
    if (isError) {
      dispatch(logout());
    }
  }, [isSuccess, isError, data, dispatch, accessToken]);

  return <AppRoutes />;
}

export default App;