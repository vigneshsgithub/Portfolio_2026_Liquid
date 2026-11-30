import type { Config } from 'tailwindcss';

/**
 * "Liquid" theme. All surface colours come from CSS variables (see globals.css)
 * so light/dark switch by flipping one class on <html>. Accents are shared.
 */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        fg: v('fg'),
        muted: v('muted'),
        card: v('card'),
        blue: '#3355FF',
        violet: '#8B3DFF',
        lime: '#C8F031',
        pink: '#FF4FD8',
      },
      fontFamily: {
        kinetic: ['var(--font-kinetic)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      screens: { xs: '400px', '3xl': '1920px' },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
};
export default config;
