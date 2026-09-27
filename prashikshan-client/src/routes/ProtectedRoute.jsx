import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * Wraps route groups that require authentication. Renders the matched
 * child route via <Outlet/> when authenticated; otherwise redirects to
 * /login and preserves the attempted location so login can bounce back.
 */
export default function ProtectedRoute() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
