import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Hash,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useUpdateMyStudentProfileMutation } from '../studentApi';
import Button from '../../../components/Button';

const INPUT_CLASS =
  'w-full rounded-xl border border-ink-200 bg-white px-3.5 py-3 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 hover:border-ink-300 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 dark:border-ink-700 dark:bg-ink-950 dark:text-white dark:hover:border-ink-600 dark:placeholder:text-ink-500';

const GENDERS = [
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
];

function getInitialForm(student) {
  return {
    enrollmentNumber: student?.enrollmentNumber || '',
    department: student?.department || '',
    course: student?.course || '',
    year: student?.year ?? '',
    semester: student?.semester ?? '',
    cgpa: student?.cgpa ?? '',
    dateOfBirth: student?.dateOfBirth ? String(student.dateOfBirth).slice(0, 10) : '',
    gender: student?.gender || 'prefer_not_to_say',
  };
}

function getLocalDate() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function Field({ label, hint, icon: Icon, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink-800 dark:text-ink-100">
        {Icon && <Icon size={15} className="text-ink-400" aria-hidden="true" />}
        {label}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink-500 dark:text-ink-400">{hint}</span>}
    </label>
  );
}

export default function BasicInfoSection({ student }) {
  const [updateProfile, { isLoading }] = useUpdateMyStudentProfileMutation();
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState(() => getInitialForm(student));
  const initialForm = getInitialForm(student);
  const hasChanges = Object.keys(initialForm).some(
    (key) => String(form[key] ?? '') !== String(initialForm[key] ?? '')
  );

  useEffect(() => {
    setForm(getInitialForm(student));
  }, [student]);

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setMessage(null);
  };

  const handleReset = () => {
    setForm(initialForm);
    setMessage(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage(null);
    try {
      await updateProfile({
        ...form,
        year: form.year === '' ? null : Number(form.year),
        semester: form.semester === '' ? null : Number(form.semester),
        cgpa: form.cgpa === '' ? null : Number(form.cgpa),
        dateOfBirth: form.dateOfBirth || null,
      }).unwrap();
      setMessage({ type: 'success', text: 'Your basic information has been saved.' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.data?.message || 'Could not save your information. Please try again.',
      });
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-start gap-4">
        <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300 sm:flex">
          <Sparkles size={22} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-white">Basic information</h2>
            {hasChanges ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                Unsaved changes
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 size={13} aria-hidden="true" />
                Up to date
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-6 text-ink-500 dark:text-ink-400">
            Keep your academic and personal details current so your profile is ready for opportunities.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section aria-labelledby="academic-details-heading" className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4 dark:border-ink-800 dark:bg-ink-950/40 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <GraduationCap size={18} className="text-indigo-500" aria-hidden="true" />
            <h3 id="academic-details-heading" className="text-sm font-semibold text-ink-900 dark:text-white">Academic details</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Enrollment number" hint="Use the ID issued by your institution." icon={Hash}>
              <input
                autoComplete="off"
                value={form.enrollmentNumber}
                onChange={set('enrollmentNumber')}
                className={INPUT_CLASS}
                placeholder="e.g. STU2026001"
              />
            </Field>
            <Field label="Department" icon={Building2}>
              <input
                autoComplete="organization-title"
                value={form.department}
                onChange={set('department')}
                className={INPUT_CLASS}
                placeholder="e.g. Computer Science"
              />
            </Field>
            <Field label="Course">
              <input
                autoComplete="off"
                value={form.course}
                onChange={set('course')}
                className={INPUT_CLASS}
                placeholder="e.g. B.Tech"
              />
            </Field>
            <Field label="Year of study">
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="6"
                step="1"
                value={form.year}
                onChange={set('year')}
                className={INPUT_CLASS}
                placeholder="1–6"
              />
            </Field>
            <Field label="Current semester">
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="12"
                step="1"
                value={form.semester}
                onChange={set('semester')}
                className={INPUT_CLASS}
                placeholder="1–12"
              />
            </Field>
            <Field label="CGPA" hint="Enter a value from 0 to 10.">
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="10"
                  step="0.01"
                  value={form.cgpa}
                  onChange={set('cgpa')}
                  className={`${INPUT_CLASS} pr-14`}
                  placeholder="e.g. 8.25"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-ink-400">/ 10</span>
              </div>
            </Field>
          </div>
        </section>

        <section aria-labelledby="personal-details-heading" className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4 dark:border-ink-800 dark:bg-ink-950/40 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays size={18} className="text-indigo-500" aria-hidden="true" />
            <h3 id="personal-details-heading" className="text-sm font-semibold text-ink-900 dark:text-white">Personal details</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date of birth">
              <input
                type="date"
                max={getLocalDate()}
                value={form.dateOfBirth}
                onChange={set('dateOfBirth')}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Gender">
              <select value={form.gender} onChange={set('gender')} className={INPUT_CLASS}>
                {GENDERS.map((gender) => (
                  <option key={gender.value} value={gender.value}>{gender.label}</option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        {message && (
          <div
            role={message.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm ${
              message.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
            }`}
          >
            {message.type === 'error' ? <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> : <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-ink-100 pt-4 dark:border-ink-800 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-500 dark:text-ink-400">Your changes are saved securely to your student profile.</p>
          <div className="flex gap-2 sm:justify-end">
            <Button type="button" variant="ghost" icon={RotateCcw} onClick={handleReset} disabled={!hasChanges || isLoading}>
              Discard
            </Button>
            <Button type="submit" variant="accent" icon={Save} loading={isLoading} disabled={!hasChanges}>
              Save changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
