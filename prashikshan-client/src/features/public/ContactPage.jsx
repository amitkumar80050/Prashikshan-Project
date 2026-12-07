import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, Phone, MapPin, Send, CheckCircle2, Building, ShieldCheck } from 'lucide-react';
import Button from '../../components/Button';

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data) => {
    // Simulated contact dispatch
    await new Promise((r) => setTimeout(r, 600));
    setSuccess(true);
    reset();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="text-center space-y-3">
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
          Get in Touch
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          Contact the Prashikshan Platform Desk
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-ink-600 dark:text-ink-400">
          Reach out for institutional onboarding, technical support, corporate partnerships, or grievance resolution.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Contact Information Cards */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900 space-y-4">
            <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
              National Secretariat & Help Desk
            </h2>

            <div className="space-y-3 text-xs text-ink-600 dark:text-ink-300">
              <div className="flex items-start gap-3">
                <MapPin className="text-primary-600 shrink-0 mt-0.5" size={18} />
                <div>
                  <strong className="block text-ink-900 dark:text-white font-semibold">Headquarters</strong>
                  Prashikshan National Digital Tower, Bakshi Ka Talab, Lucknow, Uttar Pradesh - 226201, India
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="text-primary-600 shrink-0" size={18} />
                <div>
                  <strong className="block text-ink-900 dark:text-white font-semibold">Support Desk</strong>
                  amityadav50800@gmail.com
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="text-primary-600 shrink-0" size={18} />
                <div>
                  <strong className="block text-ink-900 dark:text-white font-semibold">contact Helpline</strong>
                  +91 9169137366 (Mon – Fri, 9:00 AM – 6:00 PM IST)
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 text-emerald-900 text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="text-emerald-600" size={18} />
              <span>Grievance Redressal Mechanism</span>
            </div>
            <p className="text-emerald-800 leading-relaxed">
              For escalation of institutional complaints, verification inquiries, or formal appeals, issues are handled with strict audit attribution under Module 37 Governance.
            </p>
          </div>
        </div>

        {/* Contact Submission Form */}
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <h2 className="font-display text-base font-bold text-ink-900 dark:text-white mb-4">
            Send us a Message
          </h2>

          {success ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="text-emerald-600" size={18} />
                Message Transmitted Successfully
              </div>
              <p className="mt-1 text-xs text-emerald-800">
                Your inquiry has been assigned ticket ID <strong className="font-mono">PRASH-INQ-{Math.floor(100000 + Math.random() * 900000)}</strong>. Our team will contact you within 1 business day.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="mt-4 text-xs font-semibold text-emerald-700 underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="name" className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Full Name *
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Prof. Ramesh Sharma / Dr. Jane Doe"
                  className="w-full rounded-xl border border-ink-200 px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  {...register('name', { required: 'Full name is required' })}
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="email" className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Official Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="contact@institution.edu"
                  className="w-full rounded-xl border border-ink-200 px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                  })}
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="category" className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Inquiry Category *
                </label>
                <select
                  id="category"
                  className="w-full rounded-xl border border-ink-200 px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  {...register('category', { required: 'Please select a category' })}
                >
                  <option value="institution">College Onboarding & Drive Coordination</option>
                  <option value="corporate">Company Hiring & Live Projects</option>
                  <option value="student">Student Technical Support</option>
                  <option value="verification">Certificate Verification Assistance</option>
                  <option value="grievance">Grievance Escalation</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Message Description *
                </label>
                <textarea
                  id="message"
                  rows={4}
                  placeholder="Provide context regarding your query..."
                  className="w-full rounded-xl border border-ink-200 px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  {...register('message', { required: 'Message cannot be empty', minLength: { value: 15, message: 'Minimum 15 characters' } })}
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
              </div>

              <Button type="submit" variant="accent" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Transmitting…' : 'Submit Inquiry'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
