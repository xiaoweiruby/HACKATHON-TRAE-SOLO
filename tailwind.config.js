/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'trae-green': {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#76ED95', // 主绿色 rgb(118,237,149)
          400: '#5BB573', // 浅绿色 rgb(91,181,115)
          500: '#407C51', // 辅助绿色 rgb(64,124,81)
          600: '#25442F', // 中绿色 rgb(37,68,47)
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        'trae-dark': {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#A0B0D0', // 深色 rgb(10,11,13) - 注意：这里使用了更合适的深色
          950: '#0a0b0d', // 深色 rgb(10,11,13)
        }
      },
      backgroundImage: {
        'trae-gradient': 'linear-gradient(135deg, #25442F 0%, #407C51 25%, #5BB573 50%, #76ED95 75%, #76ED95 100%)',
        'trae-dark-gradient': 'linear-gradient(135deg, #0a0b0d 0%, #25442F 50%, #407C51 100%)',
      }
    },
  },
  plugins: [],
};
