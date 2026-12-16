export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Be Vietnam Pro"', 'sans-serif'], display: ['"Nunito"', 'sans-serif'] },
      colors: {
        cream: '#FFFDF7', creamDark: '#F8F3E6', mint: '#D1FAE5', mintDeep: '#10B981',
        coral: '#FF7E5F', coralSoft: '#FFF0EC', sun: '#FEF08A', ink: '#2D3142', muted: '#6B7280'
      },
      boxShadow: {
        soft: '0 8px 24px -6px rgba(45,49,66,0.08)',
        card: '0 4px 16px -2px rgba(255,126,95,0.08)'
      }
    }
  }
}
