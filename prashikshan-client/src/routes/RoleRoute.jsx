import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * Nested inside ProtectedRoute for routes that additionally require a
 * specific role (mirrors the backend's authorize() RBAC middleware, so
 * the UI never shows a control the API would reject anyway).
 *
 * Usage: <Route element={<RoleRoute allowed={['college_admin']} />}>...</Route>
 */
export default function RoleRoute({ allowed = [] }) {
  const { user } = useSelector((state) => state.auth);

  if (!user || !allowed.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
