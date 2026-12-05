/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Redesigned Palette
        darkforest: '#142D21',
        forest: {
          DEFAULT: '#254D36',
          deep: '#142D21',
          light: '#326447',
        },
        olive: '#788C55',
        leaf: {
          DEFAULT: '#788C55',
          light: '#8FA46B',
        },
        ivory: {
          DEFAULT: '#F7F6F0',
          dark: '#ECEAE0',
        },
        cream: {
          DEFAULT: '#F7F6F0',
          dark: '#ECEAE0',
        },
        charcoal: '#19221C',
        ink: {
          DEFAULT: '#19221C',
          secondary: '#69736A',
        },
        muted: '#69736A',
        border: {
          DEFAULT: '#DFE4DB',
        },
        limeaccent: '#DCE9A5',
        harvest: {
          DEFAULT: '#DCE9A5',
          light: '#E7F0BF',
          dark: '#A86D16',
        },
        sage: {
          DEFAULT: '#EDF1E8',
          dark: '#DFE6D6',
        },
        status: {
          success: '#254D36',
          warning: '#A86D16',
          error: '#B83D3D',
        },
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        heading: ['Manrope', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        'editorial': '1320px',
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '12px',
      },
    },
  },
  plugins: [],
}
