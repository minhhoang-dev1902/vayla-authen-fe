'use client'

import { usePrivy } from '@privy-io/react-auth'
import { Dashboard } from '@/components/Dashboard'

export default function Home() {
  const { ready, authenticated, login } = usePrivy()

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div style={{ color: 'var(--muted)' }} className="mono text-sm animate-pulse">
          initializing...
        </div>
      </div>
    )
  }

  if (authenticated) {
    return <Dashboard />
  }

  return <LoginScreen onLogin={login} />
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'var(--accent)' }}
      />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo / title */}
        <div className="mb-10 text-center">
          <div
            className="mono text-xs mb-3 tracking-widest uppercase"
            style={{ color: 'var(--accent)' }}
          >
            web2 + web3 auth
          </div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ color: 'var(--text)' }}>
            Privy Demo
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            Sign in with Google or connect your wallet
          </p>
        </div>

        {/* Login card */}
        <div
          className="rounded-2xl p-6 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          {/* Google login */}
          <button
            onClick={onLogin}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 hover:opacity-90 active:scale-95 mb-3"
            style={{ background: 'var(--accent)', color: '#fff' }}
          >
            <GoogleIcon />
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
            <span className="text-xs mono" style={{ color: 'var(--muted)' }}>
              or
            </span>
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          </div>

          {/* Wallet login */}
          <button
            onClick={onLogin}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm border transition-all duration-200 hover:border-opacity-80 active:scale-95"
            style={{
              background: 'transparent',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
            onMouseEnter={e => {
              ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
            }}
            onMouseLeave={e => {
              ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
            }}
          >
            <WalletIcon />
            Connect Wallet
          </button>
        </div>

        {/* Note */}
        <p className="mt-5 text-center text-xs mono" style={{ color: 'var(--muted)' }}>
          Privy handles auth · No seed phrase needed
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}

function WalletIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
      <circle cx="17" cy="15" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}
