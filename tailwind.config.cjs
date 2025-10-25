/****
 * Tailwind CSS configuration used by Vite build.
 */
module.exports = {
  content: ['index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#F97316',
          dark: '#EA580C'
        }
      }
    }
  },
  plugins: []
};
