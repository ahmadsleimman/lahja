/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        // Brand Color - Custom Teal/Emerald
        brand: {
          50: '#f0fdf9',
          100: '#ccfbef',
          200: '#99f6e0',
          300: '#5fe9ce',
          400: '#36a689',  // Main brand color: rgba(54, 166, 137, 1)
          500: '#2d8b72',
          600: '#24705c',
          700: '#1e5a4a',
          800: '#18453a',
          900: '#13372e',
        },
        // Authentic Arabic Color Palette (softened for a calm UX)
        arabic: {
          // softened, calming Arabic-inspired palette (keeps the feel but is easier on the eyes)
          gold: '#CBB87B',        // softer warm gold for subtle accents
          red: '#8B2E2E',         // muted burgundy for tempered emphasis
          sand: '#E8DCC8',        // warm pale sand for backgrounds
          black: '#111827',       // deep charcoal (less harsh than pure black)
          green: '#0F6B4A',       // deep but muted green/teal for primary accents
        },
        // Primary theme based on softened Arabic gold (calming)
        primary: {
          50: '#fdf9ef',
          100: '#fbf2df',
          200: '#f6e5bf',
          300: '#efcf8f',
          400: '#e7b86a',
          500: '#CBB87B', // softened Arabic Gold (accent)
          600: '#b9975f',
          700: '#947644',
          800: '#725b34',
          900: '#574427',
        },
        // Secondary theme based on muted Arabic red (tempered)
        secondary: {
          50: '#fdf6f6',
          100: '#fbebea',
          200: '#f6d2d1',
          300: '#e6a9a8',
          400: '#c77a79',
          500: '#8B2E2E', // muted burgundy for emphasis
          600: '#7a2a2a',
          700: '#632121',
          800: '#4f1c1c',
          900: '#3f1616',
        },
        // Accent theme based on muted green/teal (calming and legible)
        accent: {
          50: '#f3fbf6',
          100: '#e8f7ee',
          200: '#cfeedd',
          300: '#9fd9bb',
          400: '#54b88c',
          500: '#0F6B4A', // deep muted green/teal for primary accents
          600: '#0e5f44',
          700: '#0c5137',
          800: '#0b412b',
          900: '#093521',
        },
        // Sand tones for background elements (warmer, softer)
        sand: {
          50: '#fbf7f1',
          100: '#f8efe4',
          200: '#f0e6cf',
          300: '#e7d9b8',
          400: '#E8DCC8', // warm pale sand
          500: '#dbc8aa',
          600: '#c9b18c',
          700: '#b39973',
          800: '#8f7356',
          900: '#6f5641',
        },
        // Enhanced neutrals with deep charcoal for text
        neutral: {
          50: '#fbfbfb',
          100: '#f6f7f8',
          200: '#eceef0',
          300: '#dfe3e6',
          400: '#b9bdc2',
          500: '#8f9499',
          600: '#656b71',
          700: '#3f454b',
          800: '#111827', // deep charcoal for text
          900: '#0b0f14',
        }
      },
      fontFamily: {
        'sans': ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        'arabic': ['Cairo', 'Tajawal', 'Amiri', 'serif'],
        'display': ['Montserrat', 'sans-serif'],
        'body': ['Open Sans', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      minHeight: {
        'screen-safe': 'calc(100vh - env(safe-area-inset-top) - env(safe-area-inset-bottom))',
        '0': '0',
        '1/4': '25%',
        '1/2': '50%',
        '3/4': '75%',
        'full': '100%',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
        'screen-2xs': '375px',
        'screen-xs': '475px',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'fade-in-up': 'fadeInUp 0.6s ease-out',
        'fade-in-down': 'fadeInDown 0.6s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'slide-left': 'slideLeft 0.5s ease-out',
        'slide-right': 'slideRight 0.5s ease-out',
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'scale-in': 'scaleIn 0.3s ease-out',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'gradient': 'gradient 3s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': {
            opacity: '0',
            transform: 'translateY(30px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)'
          },
        },
        fadeInDown: {
          '0%': {
            opacity: '0',
            transform: 'translateY(-30px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)'
          },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        slideLeft: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideRight: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': {
            opacity: '0',
            transform: 'scale(0.9)'
          },
          '100%': {
            opacity: '1',
            transform: 'scale(1)'
          },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 6px rgba(203, 184, 123, 0.12), 0 0 12px rgba(203, 184, 123, 0.10)' },
          '100%': { boxShadow: '0 0 18px rgba(203, 184, 123, 0.18), 0 0 28px rgba(203, 184, 123, 0.14)' },
        },
      },
      screens: {
        'xs': '475px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
        '3xl': '1920px',
        // Device specific breakpoints
        'mobile-s': '320px',
        'mobile-m': '375px',
        'mobile-l': '425px',
        'tablet': '768px',
        'laptop': '1024px',
        'laptop-l': '1440px',
        'desktop': '2560px',
        // Orientation and interaction breakpoints
        'portrait': { 'raw': '(orientation: portrait)' },
        'landscape': { 'raw': '(orientation: landscape)' },
        'touch': { 'raw': '(hover: none) and (pointer: coarse)' },
        'no-touch': { 'raw': '(hover: hover) and (pointer: fine)' },
        'motion-safe': { 'raw': '(prefers-reduced-motion: no-preference)' },
        'motion-reduce': { 'raw': '(prefers-reduced-motion: reduce)' },
        'high-contrast': { 'raw': '(prefers-contrast: high)' },
        'print': { 'raw': 'print' },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'arabic-pattern': "url('/images/arabic-pattern.svg')",
        'hero-gradient': 'linear-gradient(135deg, #fbf7f1 0%, #fbf2e6 50%, #E8DCC8 100%)',
        'gold-gradient': 'linear-gradient(135deg, #CBB87B 0%, #e0c27f 50%, #d4a55a 100%)',
        'sand-gradient': 'linear-gradient(135deg, #fbf7f1 0%, #E8DCC8 50%, #dbc8aa 100%)',
        'arabic-luxury': 'linear-gradient(135deg, #111827 0%, #CBB87B 50%, #8B2E2E 100%)',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'strong': '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'glow': '0 0 20px rgba(203, 184, 123, 0.18)', // softened gold glow
        'glow-lg': '0 0 30px rgba(203, 184, 123, 0.22)',
        'glow-red': '0 0 18px rgba(139, 46, 46, 0.16)', // muted red glow
        'glow-green': '0 0 18px rgba(15, 107, 74, 0.14)', // muted green glow
        'inner-soft': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
        'arabic-luxury': '0 8px 32px rgba(17, 24, 39, 0.08), 0 4px 16px rgba(203, 184, 123, 0.06)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.75rem' }],
        '3xl': ['1.75rem', { lineHeight: '2rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '3.5rem' }],
        '6xl': ['3.75rem', { lineHeight: '4rem' }],
        '7xl': ['4.5rem', { lineHeight: '5rem' }],
        '8xl': ['6rem', { lineHeight: '6.5rem' }],
        '9xl': ['8rem', { lineHeight: '8.5rem' }],
      },
      lineHeight: {
        '3': '.75rem',
        '4': '1rem',
        '11': '2.75rem',
        '12': '3rem',
        '13': '3.25rem',
        '14': '3.5rem',
      },
      letterSpacing: {
        'tighter': '-0.05em',
        'wider': '0.05em',
        'widest': '0.25em',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
  darkMode: 'class',
}