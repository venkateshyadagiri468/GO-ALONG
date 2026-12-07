const { hairlineWidth, platformSelect } = require('nativewind/theme');

module.exports = {
  darkMode: 'class',
  content: ['./App.{js,jsx,ts,tsx}', './app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7FC',
        surface: '#FFFFFF',
        'surface-muted': '#F1F5F9',
        'ink-primary': '#182235',
        'ink-navy-mark': '#1B2538',
        'ink-secondary': '#5B6577',
        'ink-muted': '#64748B',
        'ink-subtle': '#94A3B8',
        'brand-orange': '#FF7100',
        'iris-accent': '#5046E5',
        'warm-ivory': '#FFF5E4',
        'warm-peach': '#FFF3E0',
        'warm-border': '#FDE2B8',
        'warm-text': '#6E4212',
        border: '#E2E8F0',
        hairline: '#DCE1EC',
        'error-bg': '#FEF2F2',
        'error-border': '#FECACA',
        'error-text': '#DC2626',
        'success-bg': '#ECFDF5',
        'success-border': '#A7F3D0',
        'success-text': '#047857',
      },
      fontFamily: {
        sans: platformSelect({
          ios: 'System',
          android: 'sans-serif',
          default: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        }),
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
