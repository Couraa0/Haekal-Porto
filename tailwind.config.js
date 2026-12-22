/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '400px',
      },
      colors: {
        mint: {
          soft: '#F4FAF7',
          tint: '#ECFDF5',
          border: '#D1FAE5',
        },
        brand: {
          emerald: '#059669',
          forest: '#047857',
          deep: '#064E3B',
          obsidian: '#071A14',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
        card: '0 4px 24px -3px rgba(15, 23, 42, 0.05), 0 1px 3px 0 rgba(15, 23, 42, 0.03)',
        'card-hover':
          '0 18px 38px -8px rgba(5, 150, 105, 0.14), 0 6px 14px -3px rgba(15, 23, 42, 0.05)',
        executive:
          '0 24px 48px -12px rgba(6, 78, 59, 0.18), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
