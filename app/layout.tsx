import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { AppProviders } from '@/components/providers/AppProviders'
import './globals.css'

export const metadata: Metadata = {
  title: 'ChainPilot — AI Cross-Chain DeFi Copilot',
  description: 'Swap and bridge crypto across any chain using plain English',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorBackground: '#111111',
          colorPrimary: '#ffffff',
          colorText: '#ffffff',
          colorTextSecondary: '#afafaf',
          colorInputBackground: '#1a1a1a',
          colorInputText: '#ffffff',
          colorNeutral: '#2a2a2a',
        },
      }}
    >
      <html lang="en" className="h-full">
        <body className="h-full">
          <AppProviders>{children}</AppProviders>
        </body>
      </html>
    </ClerkProvider>
  )
}
