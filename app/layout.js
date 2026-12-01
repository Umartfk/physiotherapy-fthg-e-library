import './globals.css'

export const metadata = {
  title: 'FTH Gombe Physiotherapy eLibrary',
  description: 'Physiotherapy Department, Federal Teaching Hospital Gombe',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
