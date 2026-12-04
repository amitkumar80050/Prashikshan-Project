import { useState, useRef, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

export default function OtpInput({
  length = 6,
  value = '',
  onChange,
  onComplete,
  error,
  disabled = false,
  autoFocus = true,
  className = '',
}) {
  const [digits, setDigits] = useState(() => {
    const arr = new Array(length).fill('');
    if (value) {
      for (let i = 0; i < Math.min(length, value.length); i++) {
        arr[i] = value[i];
      }
    }
    return arr;
  });

  const inputRefs = useRef([]);

  // Sync with incoming value prop
  useEffect(() => {
    if (value !== undefined) {
      const arr = new Array(length).fill('');
      for (let i = 0; i < Math.min(length, value.length); i++) {
        arr[i] = value[i];
      }
      setDigits(arr);
    }
  }, [value, length]);

  // Autofocus first input on mount
  useEffect(() => {
    if (autoFocus && inputRefs.current[0] && !disabled) {
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [autoFocus, disabled]);

  const handleChange = (e, index) => {
    const rawVal = e.target.value;
    const cleanDigits = rawVal.replace(/\D/g, '');

    // User cleared the box
    if (!cleanDigits) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      const combined = next.join('');
      onChange?.(combined);
      return;
    }

    // User pasted or typed multiple digits into this box
    if (cleanDigits.length > 1) {
      const next = [...digits];
      for (let i = 0; i < cleanDigits.length && index + i < length; i++) {
        next[index + i] = cleanDigits[i];
      }
      setDigits(next);
      const combined = next.join('');
      onChange?.(combined);

      const targetFocus = Math.min(index + cleanDigits.length, length - 1);
      inputRefs.current[targetFocus]?.focus();

      if (combined.length === length) {
        onComplete?.(combined);
      }
      return;
    }

    // Single digit input (overwrite existing digit if already filled)
    const next = [...digits];
    next[index] = cleanDigits.slice(-1);
    setDigits(next);
    const combined = next.join('');
    onChange?.(combined);

    // Auto advance to next input
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (combined.length === length) {
      onComplete?.(combined);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Current box empty: move to previous box and clear it
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        onChange?.(next.join(''));
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData?.getData('text') || '';
    const cleanDigits = pastedText.replace(/\D/g, '').slice(0, length);
    if (!cleanDigits) return;

    const next = new Array(length).fill('');
    for (let i = 0; i < cleanDigits.length; i++) {
      next[i] = cleanDigits[i];
    }
    setDigits(next);
    const combined = next.join('');
    onChange?.(combined);

    const targetFocus = Math.min(cleanDigits.length, length - 1);
    inputRefs.current[targetFocus]?.focus();

    if (combined.length === length) {
      onComplete?.(combined);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div
        className="flex items-center justify-between gap-2 sm:gap-3"
        onPaste={handlePaste}
      >
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => (inputRefs.current[idx] = el)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={length} // Don't restrict to 1 so typing over an existing char works smoothly
            value={digit}
            disabled={disabled}
            aria-label={`Digit ${idx + 1} of ${length}`}
            onChange={(e) => handleChange(e, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            className={`h-12 w-full max-w-[50px] rounded-xl border text-center font-mono text-xl font-bold transition-all duration-150 outline-none
              bg-white text-ink-900 dark:bg-ink-900 dark:text-white
              ${
                error
                  ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                  : 'border-ink-200 hover:border-ink-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:hover:border-ink-600 dark:focus:border-primary-400'
              }
              ${digit ? 'border-primary-500 bg-primary-50/20 dark:border-primary-400' : ''}
              disabled:opacity-50 disabled:cursor-not-allowed`}
          />
        ))}
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
