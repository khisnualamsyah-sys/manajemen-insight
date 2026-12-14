/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#14243A',
          light: '#1E3452',
          dark: '#0E1929',
        },
        maroon: {
          DEFAULT: '#7D263C',
          light: '#96314A',
          soft: '#F9F1F3',
        },
        canvas: '#F7F8FA',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#202833',
          muted: '#737D8B',
        },
        hairline: '#E7EAF0',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        editorial: '1240px',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(20, 36, 58, 0.04)',
        card: '0 4px 16px -2px rgba(20, 36, 58, 0.05)',
      },
    },
  },
  plugins: [],
};