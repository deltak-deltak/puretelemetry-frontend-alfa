import type { Metadata, Viewport } from 'next'
import { Rajdhani, Inter } from 'next/font/google'
import '@/styles/globals.css'
import { AuthProvider } from '@/lib/auth'
import { BottomNav } from '@/components/layout/BottomNav'

const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-rajdhani',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'PureTelemetry',
  description: 'Options-first portfolio tracker',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PureTelemetry',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1E1F22',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={`${rajdhani.variable} ${inter.variable}`}>
      <body className="bg-bg text-text-primary antialiased">
        <AuthProvider>
          <div className="min-h-screen max-w-lg mx-auto relative">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
