// Dark mode is opt-in per <html class="dark">, set before mount by index.html
// and kept in step by src/ThemeProvider.jsx.
//
// Shared dark palette (used as `dark:` variants only):
//   page        slate-950  #020617
//   surface     slate-900  #0f172a
//   line/raised slate-800  #1e293b
//   text        slate-100 / slate-300 / slate-400
//   accent      teal-400 text, teal-700 buttons (white label, AA contrast)
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {extend: {fontFamily: {sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']}}},
  plugins: [],
}
