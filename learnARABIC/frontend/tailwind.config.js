/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        // Modern Heritage Palette — Primary: Deep Teal
        primary: {
          50: '#e6f4f5',
          100: '#c2e4e8',
          200: '#85c9cf',
          300: '#47aeb7',
          400: '#0a979f',
          500: '#006D77',  // Deep Teal — main buttons, navigation, headings
          600: '#005e67',
          700: '#004e57',
          800: '#003e46',
          900: '#002e35',
        },
        brand: {
          50: '#e6f4f5',
          100: '#c2e4e8',
          200: '#85c9cf',
          300: '#47aeb7',
          400: '#0a979f',
          500: '#006D77',
          600: '#005e67',
          700: '#004e57',
          800: '#003e46',
          900: '#002e35',
        },
        // Secondary: Terracotta — CTA buttons, highlights, badges
        secondary: {
          50: '#fdf3ef',
          100: '#fae4d9',
          200: '#f5c9b3',
          300: '#efae8d',
          400: '#e9a283',
          500: '#E29578',  // Terracotta
          600: '#d47a5c',
          700: '#c65f40',
          800: '#b44430',
          900: '#922e1e',
        },
        // Accent: Muted Gold — ratings, progress markers, icons
        accent: {
          50: '#fdf8ec',
          100: '#faf0d5',
          200: '#f5e1aa',
          300: '#f0d080',
          400: '#ebc875',
          500: '#EDC06A',  // Muted Gold
          600: '#d4a84e',
          700: '#b98e38',
          800: '#9e7325',
          900: '#835e15',
        },
        // Success: Sage Green
        success: {
          50: '#eff4ee',
          100: '#d5e4d2',
          200: '#aac9a5',
          300: '#88b482',
          400: '#769656',  // Sage Green
          500: '#618048',
          600: '#4d6a3a',
          700: '#3a532c',
          800: '#273c1e',
          900: '#142610',
        },
        // Error: Soft Brick Red (Terracotta family)
        error: {
          50: '#fdf0f0',
          100: '#fadada',
          200: '#f4b5b5',
          300: '#de8f8f',
          400: '#C96E6E',  // Soft brick red
          500: '#b85a5a',
          600: '#a04646',
          700: '#883232',
          800: '#702020',
          900: '#580f0f',
        },
        // Background: Soft Cream
        background: {
          DEFAULT: '#F8F5F0',  // Soft Cream — main background
          card: '#FFFFFF',     // Card background
        },
        // Border color
        border: {
          DEFAULT: '#E5E0D8',  // Warm border matching cream background
        },
        // Text colors
        text: {
          primary: '#2B2D42',    // Charcoal — primary body text
          secondary: '#5a5c70',  // Lighter charcoal — secondary text
          muted: '#9a9baa',      // Muted text
        },
        // Keeping neutral palette for utility
        neutral: {
          50: '#F8FAFC',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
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
        'hero-gradient': 'linear-gradient(135deg, #F8F5F0 0%, #e8f4f5 50%, #c2e4e8 100%)',
        'teal-gradient': 'linear-gradient(135deg, #006D77 0%, #0a979f 50%, #47aeb7 100%)',
        'gold-gradient': 'linear-gradient(135deg, #EDC06A 0%, #f0d080 50%, #d4a84e 100%)',
        'terracotta-gradient': 'linear-gradient(135deg, #E29578 0%, #efae8d 50%, #d47a5c 100%)',
        'arabic-heritage': 'linear-gradient(135deg, #006D77 0%, #EDC06A 50%, #E29578 100%)',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'strong': '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'glow': '0 0 20px rgba(237, 192, 106, 0.22)', // muted gold glow
        'glow-lg': '0 0 30px rgba(237, 192, 106, 0.28)',
        'glow-teal': '0 0 20px rgba(0, 109, 119, 0.20)', // deep teal glow
        'glow-terracotta': '0 0 18px rgba(226, 149, 120, 0.22)', // terracotta glow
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