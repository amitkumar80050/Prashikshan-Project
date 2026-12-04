import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle,
  Save,
  Lock,
  Layers,
  Info,
  RotateCcw,
} from 'lucide-react';

export default function RoleEditor({
  roles = [],
  permissions = [],
  onSaveRolePermissions,
  isSaving = false,
}) {
  const [selectedRoleName, setSelectedRoleName] = useState(roles[0]?.name || 'student');
  const [currentPermissions, setCurrentPermissions] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const selectedRole = roles.find((r) => r.name === selectedRoleName) || roles[0];

  useEffect(() => {
    if (selectedRole) {
      setCurrentPermissions(selectedRole.permissions || []);
      setDirty(false);
      setSaveSuccess(false);
    }
  }, [selectedRoleName, roles]);

  const handleToggle = (permCode) => {
    if (selectedRoleName === 'super_admin') return; // protect super admin full permissions

    setDirty(true);
    setSaveSuccess(false);
    setCurrentPermissions((prev) =>
      prev.includes(permCode) ? prev.filter((c) => c !== permCode) : [...prev, permCode]
    );
  };

  const handleSave = async () => {
    await onSaveRolePermissions({
      role: selectedRoleName,
      permissions: currentPermissions,
    });
    setDirty(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleReset = () => {
    if (selectedRole) {
      setCurrentPermissions(selectedRole.permissions || []);
      setDirty(false);
    }
  };

  // Group permissions by module
  const permissionsByModule = permissions.reduce((acc, p) => {
    const mod = p.module || 'other';
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(p);
    return acc;
  }, {});

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      {/* Role Picker List */}
      <div className="space-y-2 lg:col-span-1">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
          Platform Roles
        </h3>
        <div className="space-y-1">
          {roles.map((r) => {
            const isSelected = r.name === selectedRoleName;
            return (
              <button
                key={r.name}
                type="button"
                onClick={() => setSelectedRoleName(r.name)}
                className={`flex w-full items-center justify-between rounded-card p-3 text-left transition-all ${
                  isSelected
                    ? 'bg-accent-600 text-white shadow-sm'
                    : 'bg-white text-ink-800 hover:bg-ink-100 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold">{r.displayName || r.name.replace('_', ' ')}</p>
                  <p
                    className={`font-mono text-[10px] ${
                      isSelected ? 'text-accent-100' : 'text-ink-400 dark:text-ink-500'
                    }`}
                  >
                    {r.name}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {r.name === 'super_admin' && (
                    <Lock size={12} className={isSelected ? 'text-accent-200' : 'text-ink-400'} />
                  )}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isSelected
                        ? 'bg-white text-accent-700'
                        : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-400'
                    }`}
                  >
                    {r.permissions?.length || 0}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Permissions Matrix Editor */}
      <div className="rounded-card border border-ink-100 bg-white p-6 shadow-card lg:col-span-3 dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 pb-4 dark:border-ink-800">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-accent-600 dark:text-accent-400" size={20} />
              <h2 className="text-lg font-semibold text-ink-900 dark:text-white">
                {selectedRole?.displayName || selectedRoleName}
              </h2>
              {selectedRoleName === 'super_admin' && (
                <span className="rounded-card bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-400">
                  Full System Governance
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
              {selectedRole?.description || 'Configure operational capabilities granted to this role.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {dirty && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-card border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              disabled={!dirty || isSaving || selectedRoleName === 'super_admin'}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-card bg-accent-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-700 disabled:opacity-40"
            >
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Save Permissions'}</span>
            </button>
          </div>
        </div>

        {saveSuccess && (
          <div className="mt-4 flex items-center gap-2 rounded-card border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle size={14} />
            <span>Role permissions updated and recorded in immutable audit log.</span>
          </div>
        )}

        {selectedRoleName === 'super_admin' && (
          <div className="mt-4 flex items-center gap-2 rounded-card border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <Info size={16} />
            <span>
              Super Admin retains full unconditional administrative authority across all modules to prevent accidental administrative lockout.
            </span>
          </div>
        )}

        {/* Modules Permission Grouping */}
        <div className="mt-6 space-y-6">
          {Object.entries(permissionsByModule).map(([moduleName, modulePerms]) => (
            <div key={moduleName} className="rounded-card border border-ink-100 bg-ink-50/40 p-4 dark:border-ink-800 dark:bg-ink-950/30">
              <div className="mb-3 flex items-center gap-2">
                <Layers size={14} className="text-ink-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink-700 dark:text-ink-300">
                  {moduleName} Module
                </h4>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {modulePerms.map((perm) => {
                  const isChecked = currentPermissions.includes(perm.code);
                  const isSuperAdmin = selectedRoleName === 'super_admin';

                  return (
                    <label
                      key={perm.code}
                      className={`flex cursor-pointer items-start gap-3 rounded-card border p-3 transition-colors ${
                        isChecked
                          ? 'border-accent-200 bg-accent-50/40 dark:border-accent-900/50 dark:bg-accent-950/20'
                          : 'border-ink-100 bg-white hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:hover:bg-ink-800'
                      } ${isSuperAdmin ? 'cursor-not-allowed opacity-90' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isSuperAdmin}
                        onChange={() => handleToggle(perm.code)}
                        className="mt-0.5 h-4 w-4 rounded border-ink-300 text-accent-600 focus:ring-accent-500"
                      />
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-ink-900 dark:text-white">
                          {perm.name}
                        </p>
                        <p className="font-mono text-[10px] text-ink-400">
                          {perm.code}
                        </p>
                        {perm.description && (
                          <p className="text-[11px] text-ink-500 dark:text-ink-400">
                            {perm.description}
                          </p>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
