import type { Metadata } from 'next'
import './globals.css'
import { PrivyClientProvider } from '@/components/PrivyClientProvider'

export const metadata: Metadata = {
  title: 'Privy Auth Demo',
  description: 'Web2 + Web3 authentication with Privy',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PrivyClientProvider>{children}</PrivyClientProvider>
      </body>
    </html>
  )
}
