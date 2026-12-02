export default function manifest() {
  return {
    name: 'FTH Gombe Physiotherapy eLibrary',
    short_name: 'Physio eLibrary',
    description: 'Physiotherapy Department, Federal Teaching Hospital, Gombe',
    start_url: '/',
    display: 'standalone',
    background_color: '#f0fdfa',
    theme_color: '#0f766e',
    icons: [
      { src: '/icon-192', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512', sizes: '512x512', type: 'image/png' },
    ],
  }
}
