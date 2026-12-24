/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm neutrals replace Tailwind's cool greys app-wide.
        gray: {
          50: '#faf6ef',
          100: '#f3ece1',
          200: '#e7dccb',
          300: '#d5c6b0',
          400: '#a8977f',
          500: '#7d6d5a',
          600: '#5f5243',
          700: '#463c31',
          800: '#2f2821',
          900: '#1d1611'
        },
        // Brand accent (chilli). Use for links, focus, selected states.
        brand: {
          50: '#fbf1ee',
          100: '#f6ddd6',
          200: '#ecb8aa',
          300: '#de8f7c',
          400: '#d26a52',
          500: '#c8462f',
          600: '#b4321f',
          700: '#962718',
          800: '#7a2014',
          900: '#5c180f'
        },
        ink: '#1d1611',
        paper: '#f6efe3',
        cream: '#fbf7f0',
        saffron: '#e3861b',
        chilli: '#b4321f',
        leaf: '#2f6b3a'
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        rise: 'rise 0.9s cubic-bezier(0.16, 1, 0.3, 1) both',
        marquee: 'marquee 40s linear infinite',
        'ticket-in': 'ticketIn 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s both',
        page: 'page 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        stagger: 'rise 0.6s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--i, 0) * 45ms) both',
        pop: 'pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        bump: 'bump 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        sheet: 'sheet 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        backdrop: 'fadeIn 0.25s ease-out both',
        grow: 'grow 0.8s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--i, 0) * 50ms) both',
        'drop-in': 'dropIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        shimmer: 'shimmer 1.6s linear infinite',
        float: 'float 14s ease-in-out infinite',
        'toast-in': 'toastIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'toast-out': 'toastOut 0.25s ease-in both',
        countdown: 'countdown 3.5s linear both'
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
      },
      keyframes: {
        // Ends on `none` so the wrapper does not trap position: fixed children (cart bar, modals).
        page: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'none', opacity: '1' }
        },
        pop: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        },
        bump: {
          '0%, 100%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.25)' }
        },
        sheet: {
          '0%': { transform: 'translateY(40px) scale(0.98)', opacity: '0' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '1' }
        },
        grow: {
          '0%': { transform: 'scaleY(0)' },
          '100%': { transform: 'scaleY(1)' }
        },
        dropIn: {
          '0%': { transform: 'translateY(-16px) rotate(-1.5deg)', opacity: '0' },
          '60%': { transform: 'translateY(3px) rotate(0.5deg)', opacity: '1' },
          '100%': { transform: 'translateY(0) rotate(0)', opacity: '1' }
        },
        toastIn: {
          '0%': { transform: 'translateX(24px) scale(0.96)', opacity: '0' },
          '100%': { transform: 'translateX(0) scale(1)', opacity: '1' }
        },
        toastOut: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(24px)', opacity: '0' }
        },
        countdown: {
          '0%': { transform: 'scaleX(1)' },
          '100%': { transform: 'scaleX(0)' }
        },
        float: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(40px, 30px) scale(1.08)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        rise: {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        ticketIn: {
          '0%': { transform: 'translateY(-40px) rotate(0deg)', opacity: '0' },
          '100%': { transform: 'translateY(0) rotate(4deg)', opacity: '1' }
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
