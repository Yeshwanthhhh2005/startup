/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  // hover: utilities apply only on devices that can really hover, so effects don't stick after a tap.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      // `touch:` styles apply only on touch screens (phones, tablets), leaving mouse layouts untouched.
      screens: {
        touch: { raw: '(pointer: coarse)' },
      },
      colors: {
        ink: {
          DEFAULT: '#171717',
          soft: '#444444',
          muted: '#777777',
          faint: '#9a9a96',
        },
        paper: {
          DEFAULT: '#FAFAF8',
          warm: '#F4F3EF',
          card: '#FFFFFF',
        },
        line: {
          DEFAULT: '#EAEAE7',
          strong: '#D8D7D2',
        },
        accent: {
          DEFAULT: '#1d4ed8',
          deep: '#1e3a5f',
          violet: '#7c3aed',
          cyan: '#0891b2',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Geist"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.04em' }],
      },
      letterSpacing: {
        tightish: '-0.02em',
        editorial: '-0.03em',
      },
      maxWidth: {
        '8xl': '88rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'line-grow': {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 0.6s ease both',
        'line-grow': 'line-grow 0.8s cubic-bezier(0.16, 1, 0.3, 1) both',
        // Keyframes for the animations below live in index.css
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 10s ease-in-out infinite',
        drift: 'drift 22s ease-in-out infinite alternate',
        marquee: 'marquee 60s linear infinite',
        'gradient-pan': 'gradient-pan 8s linear infinite',
        'spin-slow': 'orbit 24s linear infinite',
        'pulse-soft': 'pulse-soft 4s ease-in-out infinite',
        'pop-in': 'pop-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both',
      },
    },
  },
  plugins: [],
};
