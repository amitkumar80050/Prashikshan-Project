import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import Button from '../Button';

/**
 * Schema-driven form wrapper handling controlled inputs, inline validation errors,
 * dirty-state detection, server field-error binding, and retryable submissions.
 */
export default function ProfileForm({
  initialValues = {},
  schema = [],
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Save changes',
  onCancel,
  serverError = null,
}) {
  const [savedNotice, setSavedNotice] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm({ defaultValues: initialValues });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  useEffect(() => {
    const fieldErrors = serverError?.data?.errors;
    if (Array.isArray(fieldErrors)) {
      fieldErrors.forEach((item) => {
        if (item?.field && item?.message) {
          setError(item.field, { type: 'server', message: item.message });
        }
      });
    }
  }, [serverError, setError]);

  const handleFormSubmit = async (values) => {
    setSavedNotice(false);
    try {
      await onSubmit(values);
      setSavedNotice(true);
    } catch {
      // Handled via serverError / caller toast
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {schema.map((field) => {
          const fieldError = errors[field.name]?.message;
          const colSpan = field.fullWidth ? 'sm:col-span-2' : '';

          if (field.type === 'textarea') {
            return (
              <div key={field.name} className={`space-y-1.5 ${colSpan}`}>
                <label
                  htmlFor={`pf-${field.name}`}
                  className="block text-xs font-semibold text-ink-700 dark:text-ink-200"
                >
                  {field.label}
                  {field.required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <textarea
                  id={`pf-${field.name}`}
                  rows={field.rows || 3}
                  placeholder={field.placeholder}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition dark:bg-ink-900 dark:text-white ${
                    fieldError
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500/20'
                      : 'border-ink-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700'
                  }`}
                  {...register(field.name, field.rules)}
                />
                {fieldError && (
                  <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400" role="alert">
                    <AlertCircle size={12} /> {fieldError}
                  </p>
                )}
              </div>
            );
          }

          if (field.type === 'select') {
            return (
              <div key={field.name} className={`space-y-1.5 ${colSpan}`}>
                <label
                  htmlFor={`pf-${field.name}`}
                  className="block text-xs font-semibold text-ink-700 dark:text-ink-200"
                >
                  {field.label}
                  {field.required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <select
                  id={`pf-${field.name}`}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition dark:bg-ink-900 dark:text-white ${
                    fieldError
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500/20'
                      : 'border-ink-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700'
                  }`}
                  {...register(field.name, field.rules)}
                >
                  {(field.options || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {fieldError && (
                  <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400" role="alert">
                    <AlertCircle size={12} /> {fieldError}
                  </p>
                )}
              </div>
            );
          }

          return (
            <div key={field.name} className={`space-y-1.5 ${colSpan}`}>
              <label
                htmlFor={`pf-${field.name}`}
                className="block text-xs font-semibold text-ink-700 dark:text-ink-200"
              >
                {field.label}
                {field.required && <span className="ml-1 text-red-500">*</span>}
              </label>
              <input
                id={`pf-${field.name}`}
                type={field.type || 'text'}
                placeholder={field.placeholder}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition dark:bg-ink-900 dark:text-white ${
                  fieldError
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500/20'
                    : 'border-ink-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700'
                }`}
                {...register(field.name, field.rules)}
              />
              {field.helperText && !fieldError && (
                <p className="text-[11px] text-ink-400">{field.helperText}</p>
              )}
              {fieldError && (
                <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400" role="alert">
                  <AlertCircle size={12} /> {fieldError}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          <span className="flex items-center gap-1.5">
            <AlertCircle size={14} />
            {serverError?.data?.message || 'Unable to save changes. Please retry.'}
          </span>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {savedNotice && !isDirty && !serverError && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 size={14} /> Changes saved successfully.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
