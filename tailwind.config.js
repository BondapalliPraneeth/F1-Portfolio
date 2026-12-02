/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: v('bg'),
        ink2: v('bg2'),
        surface: v('surface'),
        line: v('line'),
        race: v('accent'),
        accent2: v('accent2'),
        ice: v('ice'),
        raceDeep: v('accent-deep'),
        paper: v('white'),
        muted: v('muted'),
        live: v('live'),
        dev: v('dev'),
        plan: v('plan'),
      },
      fontFamily: {
        display: ['"Archivo"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      screens: { xs: '420px' },
    },
  },
  plugins: [],
};
