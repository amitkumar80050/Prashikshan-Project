/**
 * Design tokens for Prashikshan.
 * ink    = neutral base (text, surfaces, borders) with a slight indigo tint
 * accent = interactive color (links, primary buttons, focus, active toggles)
 * amber  = opportunity (CTAs, postings)    teal = growth (progress, success)
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#F4F5F9',
          100: '#E4E6F0',
          200: '#CBD0E3',
          300: '#9AA1C4',
          400: '#737BA3',
          500: '#565E87',
          600: '#424970',
          700: '#2F3558',
          800: '#1E2340',
          900: '#141830',
          950: '#0B0E20',
        },
        accent: {
          50: '#EEF0FF',
          100: '#E0E4FF',
          200: '#C7CDFE',
          300: '#A5ADFC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        amber: { 100: '#FCEED3', 400: '#EFA83B', 600: '#C9821E' },
        teal: { 100: '#DCF0EA', 400: '#2E9E82', 600: '#1F7A64' },
        paper: '#FAFAFD',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: { card: '0.75rem' },
      boxShadow: {
        card: '0 1px 2px 0 rgba(22, 27, 58, 0.06), 0 1px 3px 0 rgba(22, 27, 58, 0.08)',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
