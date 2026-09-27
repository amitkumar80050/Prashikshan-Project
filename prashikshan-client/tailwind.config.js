/**
 * Design tokens for Prashikshan.
 *
 * Palette rationale: the platform bridges two worlds — academia and
 * industry — so the palette pairs an academic "ink" base with an
 * "opportunity" amber accent (job/internship postings, CTAs) and a
 * "growth" teal (progress, certificates, success states). Deliberately
 * avoiding both the generic warm-cream/terracotta and black/neon defaults.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#F4F5F9',
          100: '#E4E6F0',
          300: '#9AA1C4',
          500: '#4A5490',
          700: '#2B3266',
          900: '#161B3A', // primary brand — headers, nav, dark surfaces
        },
        amber: {
          100: '#FCEED3',
          400: '#EFA83B', // opportunity accent — CTAs, postings, highlights
          600: '#C9821E',
        },
        teal: {
          100: '#DCF0EA',
          400: '#2E9E82', // growth accent — progress, success, certificates
          600: '#1F7A64',
        },
        paper: '#FAFAF8', // light-mode background
        ink50: '#F4F5F9',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        card: '0.75rem',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(22, 27, 58, 0.06), 0 1px 3px 0 rgba(22, 27, 58, 0.08)',
      },
    },
  },
  darkMode: 'class', // add this line
  // ...rest of your existing config
  plugins: [],
};
