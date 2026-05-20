import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          950: '#06070b',
          900: '#0a0c12',
          850: '#0d1018',
          800: '#11141d',
          700: '#161a25',
          600: '#1d2230',
          500: '#262c3d',
          400: '#3a4256',
        },
        flame: {
          50: '#fff5ec',
          100: '#ffe6d0',
          200: '#ffc89a',
          300: '#ffa460',
          400: '#ff8730',
          500: '#ff6a00',
          600: '#e85800',
          700: '#b94300',
          800: '#8b3200',
          900: '#5d2100',
        },
        mist: {
          50: 'rgba(255,255,255,0.92)',
          100: 'rgba(255,255,255,0.78)',
          200: 'rgba(255,255,255,0.6)',
          300: 'rgba(255,255,255,0.42)',
          400: 'rgba(255,255,255,0.28)',
          500: 'rgba(255,255,255,0.18)',
          600: 'rgba(255,255,255,0.10)',
          700: 'rgba(255,255,255,0.06)',
        },
      },
      boxShadow: {
        glass:
          '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 -1px 0 0 rgba(0,0,0,0.4) inset, 0 30px 60px -20px rgba(0,0,0,0.6)',
        neon:
          '0 0 0 1px rgba(255,106,0,0.4), 0 0 24px rgba(255,106,0,0.35), 0 0 60px rgba(255,106,0,0.25)',
        soft: '0 24px 80px -20px rgba(0,0,0,0.65)',
      },
      backgroundImage: {
        'radial-flare':
          'radial-gradient(60% 60% at 50% 0%, rgba(255,106,0,0.18) 0%, rgba(255,106,0,0) 70%)',
        'noise-fine':
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence baseFrequency='0.9' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.06 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
      },
      keyframes: {
        breathe: {
          '0%, 100%': { opacity: '0.7', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.04)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        spinSlow: {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        breathe: 'breathe 6s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        floaty: 'floaty 7s ease-in-out infinite',
        'spin-slow': 'spinSlow 22s linear infinite',
      },
      transitionTimingFunction: {
        'soft-spring': 'cubic-bezier(0.22, 1, 0.36, 1)',
        'snappy': 'cubic-bezier(0.6, 0.05, 0.1, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
