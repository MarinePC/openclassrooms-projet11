import type { Metadata } from 'next'
import { Manrope, Inter } from 'next/font/google'
import { AuthProvider } from '@/contexts/AuthContext'
import '../styles/globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-heading',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
})


export const metadata: Metadata = {
  title: 'Abricot',
  description: 'SaaS de gestion de projet collaboratif',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${manrope.variable} ${inter.variable}`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}