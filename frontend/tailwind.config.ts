import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ember: '#FF9F0A',
        midnight: '#120F0B',
        surface: '#211C15',
        elevated: '#2D261D',
        cream: '#FFF8EA',
        muted: '#B8AA96',
      },
    },
  },
  plugins: [],
} satisfies Config;
