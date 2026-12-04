import { useGetRolesAndPermissionsQuery, useUpdateRolePermissionsMutation } from './adminApi';
import RoleEditor from './components/RoleEditor';
import AdminNav from './components/AdminNav';

export default function RolesPermissionsPage() {
  const { data, isLoading, isError } = useGetRolesAndPermissionsQuery();
  const [updateRolePermissions, { isLoading: isSaving }] = useUpdateRolePermissionsMutation();

  const handleSavePermissions = async ({ role, permissions }) => {
    try {
      await updateRolePermissions({ role, permissions }).unwrap();
    } catch (err) {
      console.error('Failed to update role permissions:', err);
    }
  };

  return (
    <div className="space-y-6">
      <AdminNav />

      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          Role-Based Access Control (RBAC) Matrix
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Govern and configure platform-wide authorization privileges and scope per user role.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
        </div>
      ) : isError ? (
        <div className="rounded-card border border-rose-200 bg-rose-50 p-6 text-center text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          Failed to load roles and permissions matrix. Ensure administrative session is active.
        </div>
      ) : (
        <RoleEditor
          roles={data?.roles || []}
          permissions={data?.permissions || []}
          onSaveRolePermissions={handleSavePermissions}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}
