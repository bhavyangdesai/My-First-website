import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cafe: {
          950: '#0c0807',
          900: '#150f0e',
          850: '#1d1615',
          800: '#261e1c',
          700: '#3c302d',
          600: '#584742',
          500: '#7e665f',
          400: '#a68c83',
          300: '#c8b4ab',
          200: '#e5dad4',
          100: '#f5efe9',
          50: '#faf7f4',
          gold: '#cba358',
          'gold-light': '#dfbe7e',
          caramel: '#b86d38',
          crema: '#e8cb9b',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(1.5deg)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
