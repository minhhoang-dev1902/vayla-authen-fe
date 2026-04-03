'use client'

import { PrivyProvider } from '@privy-io/react-auth'

export function PrivyClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
      config={{
        // Cho phép đăng nhập bằng Google và External Wallet
        loginMethods: ['google', 'wallet'],

        appearance: {
          theme: 'dark',
          accentColor: '#7c6af7',
          logo: undefined,
          showWalletLoginFirst: false,
        },

        // Tự tạo embedded wallet cho user chưa có ví (optional)
        embeddedWallets: {
          createOnLogin: 'off', // tắt embedded wallet, chỉ dùng external
        },
      }}
    >
      {children}
    </PrivyProvider>
  )
}
