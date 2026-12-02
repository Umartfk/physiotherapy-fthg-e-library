import './globals.css'
import RegisterSW from '@/components/RegisterSW'

export const metadata = {
  title: 'FTH Gombe Physiotherapy eLibrary',
  description: 'Physiotherapy Department, Federal Teaching Hospital Gombe',
}

export const viewport = {
  themeColor: '#0f766e',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <RegisterSW />
        {children}
      </body>
    </html>
  )
}
