import colors from 'tailwindcss/colors'

// Dark mode is opt-in per <html class="dark">, set before mount by index.html
// and kept in step by src/ThemeProvider.jsx.
//
// One accent only: `primary` points at Tailwind's blue scale (#2563eb at 600).
// Decorative teal is gone; emerald stays for success, red for errors, amber for
// warnings. Use primary-* for anything that used to be teal.
//
// Shared dark palette (used as `dark:` variants only):
//   page        slate-950  #020617
//   surface     slate-900  #0f172a
//   line/raised slate-800  #1e293b
//   text        slate-100 / slate-300 / slate-400
//   accent      primary-400 text, primary-600 buttons (white label, AA)
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {primary: colors.blue},
      fontFamily: {sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']},
    },
  },
  plugins: [],
}
