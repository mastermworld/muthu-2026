// Palettes sampled from the ID card artwork (new_ID_card_bg.jpg).
// Crimson ribbon (#B91802) — primary actions, headings, gradients.
const crimson = {
  50: '#fff4ef',
  100: '#ffe4d9',
  200: '#ffc5b3',
  300: '#fd9a80',
  400: '#ef5f3f',
  500: '#d4300f',
  600: '#b91802',
  700: '#981404',
  800: '#7c1709',
  900: '#5e130a',
};

// Yellow field (#FEF405) through statue gold (#ECB22C) to sword bronze (#AF790A).
const gold = {
  50: '#fffde8',
  100: '#fffac4',
  200: '#fff585',
  300: '#fef405',
  400: '#fcd730',
  500: '#ecb22c',
  600: '#cf9417',
  700: '#af790a',
  800: '#8a5d0c',
  900: '#6c480f',
};

// Ribbon red (#B40101) deepening to the maroon ribbon shadows.
const maroon = {
  50: '#fdf3f2',
  100: '#fbe2e0',
  200: '#f6c3bf',
  300: '#ec948d',
  400: '#da574d',
  500: '#b40101',
  600: '#970b06',
  700: '#7c1208',
  800: '#621109',
  900: '#4a0e08',
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: crimson,
        secondary: gold,
        accent: maroon,

        // Built-in palettes remapped to the ID card colours so the many
        // hard-coded classes (e.g. bg-orange-500, text-indigo-600) follow the theme.
        // blue, green/emerald and gray are left alone: they signal info, success and neutral states.
        orange: crimson,
        red: maroon,
        yellow: gold,
        amber: gold,
        indigo: crimson,
        purple: crimson,
        violet: crimson,

        neutral: {
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
        },
        // Legacy colors for compatibility
        foreground: "#1c1917",
        background: "#fafaf9",
        subtle: "#d6d3d1",
      },
      // Inter/Poppins have no Tamil glyphs, so Tamil text falls through to Noto Sans Tamil
      // while English keeps the Latin font.
      fontFamily: {
        sans: ['Inter', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
        display: ['Poppins', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
        tamil: ['"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'slide-down': 'slideDown 0.4s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'gradient': 'gradient 6s ease infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'hero-pattern': "url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ecb22c\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')",
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
