'use client'

import { usePrivy, useWallets } from '@privy-io/react-auth'
import { useState, useEffect } from 'react'
import { apiFetch } from '@/lib/api'

export function Dashboard() {
  const { user, logout, getAccessToken, linkWallet, unlinkWallet } = usePrivy()
  const { wallets } = useWallets()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [apiResult, setApiResult] = useState<any>(null)

  // Lấy profile từ BE ngay khi vào dashboard
  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    setLoading(true)
    setError('')
    try {
      const token = await getAccessToken()
      const data = await apiFetch('/api/me', token!)
      setProfile(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function callProtectedApi() {
    setLoading(true)
    setError('')
    setApiResult(null)
    try {
      const token = await getAccessToken()
      const data = await apiFetch('/api/protected', token!)
      setApiResult(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // Lấy thông tin login method của user
  const googleAccount = user?.linkedAccounts?.find(a => a.type === 'google_oauth')
  const walletAccounts = user?.linkedAccounts?.filter(a => a.type === 'wallet') || []
  const connectedWallet = wallets?.[0]

  function truncate(addr: string) {
    return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : ''
  }

  return (
    <div className="min-h-screen p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pt-4">
        <div>
          <div className="mono text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--accent)' }}>
            dashboard
          </div>
          <h1 className="text-2xl font-semibold">Welcome back</h1>
        </div>
        <button
          onClick={logout}
          className="mono text-xs px-4 py-2 rounded-lg border transition-colors"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = 'var(--text)')}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = 'var(--muted)')}
        >
          logout
        </button>
      </div>

      <div className="space-y-4">
        {/* Privy User ID */}
        <Card title="Privy User ID">
          <p className="mono text-sm break-all" style={{ color: 'var(--accent)' }}>
            {user?.id}
          </p>
        </Card>

        {/* Google Account */}
        <Card title="Google Account" badge={googleAccount ? 'connected' : 'not linked'} badgeGreen={!!googleAccount}>
          {googleAccount ? (
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: 'var(--accent)', color: '#fff' }}
              >
                {(googleAccount as any).email?.[0]?.toUpperCase() || 'G'}
              </div>
              <div>
                <div className="text-sm font-medium">{(googleAccount as any).name || 'Google User'}</div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>
                  {(googleAccount as any).email}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              No Google account linked
            </p>
          )}
        </Card>

        {/* Wallet */}
        <Card
          title="External Wallet"
          badge={walletAccounts.length > 0 ? 'connected' : 'not linked'}
          badgeGreen={walletAccounts.length > 0}
        >
          {walletAccounts.length > 0 ? (
            <div className="space-y-2">
              {walletAccounts.map((w: any) => (
                <div key={w.address} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ background: 'var(--accent2)' }}
                    />
                    <span className="mono text-sm">{truncate(w.address)}</span>
                    <span className="text-xs px-2 py-0.5 rounded-md mono" style={{ background: 'var(--border)', color: 'var(--muted)' }}>
                      {w.walletClientType || 'wallet'}
                    </span>
                  </div>
                  <button
                    onClick={() => unlinkWallet(w.address)}
                    className="text-xs mono transition-colors"
                    style={{ color: 'var(--muted)' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#f87171')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = 'var(--muted)')}
                  >
                    unlink
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                No wallet linked
              </p>
              <button
                onClick={linkWallet}
                className="text-xs mono px-3 py-1.5 rounded-lg transition-colors"
                style={{ background: 'var(--accent)', color: '#fff' }}
              >
                + Link Wallet
              </button>
            </div>
          )}

          {/* Link thêm ví nếu chưa có */}
          {walletAccounts.length > 0 && (
            <button
              onClick={linkWallet}
              className="mt-3 text-xs mono px-3 py-1.5 rounded-lg border transition-colors"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
              onMouseEnter={e => {
                ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
                ;(e.currentTarget as HTMLElement).style.color = 'var(--text)'
              }}
              onMouseLeave={e => {
                ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLElement).style.color = 'var(--muted)'
              }}
            >
              + Link another wallet
            </button>
          )}
        </Card>

        {/* Backend Profile */}
        <Card title="Backend Profile (GET /api/me)">
          {loading ? (
            <p className="text-sm mono animate-pulse" style={{ color: 'var(--muted)' }}>
              fetching...
            </p>
          ) : error ? (
            <div className="text-sm text-red-400 mono">{error}</div>
          ) : profile ? (
            <pre
              className="text-xs mono overflow-auto p-3 rounded-lg"
              style={{ background: 'var(--bg)', color: 'var(--accent2)' }}
            >
              {JSON.stringify(profile, null, 2)}
            </pre>
          ) : null}
          <button
            onClick={fetchProfile}
            className="mt-3 text-xs mono px-3 py-1.5 rounded-lg border transition-colors"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
            onMouseEnter={e => {
              ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
              ;(e.currentTarget as HTMLElement).style.color = 'var(--text)'
            }}
            onMouseLeave={e => {
              ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
              ;(e.currentTarget as HTMLElement).style.color = 'var(--muted)'
            }}
          >
            ↻ refresh
          </button>
        </Card>

        {/* Protected API test */}
        <Card title="Test Protected API (POST /api/protected)">
          <button
            onClick={callProtectedApi}
            disabled={loading}
            className="text-sm px-4 py-2 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50"
            style={{ background: 'var(--accent)', color: '#fff' }}
          >
            {loading ? 'calling...' : 'Call Protected Endpoint'}
          </button>
          {apiResult && (
            <pre
              className="mt-3 text-xs mono overflow-auto p-3 rounded-lg"
              style={{ background: 'var(--bg)', color: 'var(--accent2)' }}
            >
              {JSON.stringify(apiResult, null, 2)}
            </pre>
          )}
        </Card>

        {/* Token inspector */}
        <TokenInspector getAccessToken={getAccessToken} />
      </div>
    </div>
  )
}

function Card({
  title,
  children,
  badge,
  badgeGreen,
}: {
  title: string
  children: React.ReactNode
  badge?: string
  badgeGreen?: boolean
}) {
  return (
    <div
      className="rounded-2xl p-5 border"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold mono tracking-wide" style={{ color: 'var(--muted)' }}>
          {title}
        </h2>
        {badge && (
          <span
            className="text-xs mono px-2 py-0.5 rounded-full"
            style={{
              background: badgeGreen ? 'rgba(74,222,128,0.1)' : 'rgba(107,107,128,0.2)',
              color: badgeGreen ? 'var(--accent2)' : 'var(--muted)',
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function TokenInspector({ getAccessToken }: { getAccessToken: () => Promise<string | null> }) {
  const [token, setToken] = useState('')
  const [show, setShow] = useState(false)

  async function fetchToken() {
    const t = await getAccessToken()
    setToken(t || '')
    setShow(true)
  }

  return (
    <Card title="Access Token (gửi lên BE)">
      {!show ? (
        <button
          onClick={fetchToken}
          className="text-xs mono px-3 py-1.5 rounded-lg border transition-colors"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          onMouseEnter={e => {
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
            ;(e.currentTarget as HTMLElement).style.color = 'var(--text)'
          }}
          onMouseLeave={e => {
            ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
            ;(e.currentTarget as HTMLElement).style.color = 'var(--muted)'
          }}
        >
          Show JWT token
        </button>
      ) : (
        <div>
          <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>
            Gửi token này lên BE qua header:{' '}
            <span className="mono" style={{ color: 'var(--accent)' }}>
              Authorization: Bearer &lt;token&gt;
            </span>
          </p>
          <pre
            className="text-xs mono break-all whitespace-pre-wrap p-3 rounded-lg"
            style={{ background: 'var(--bg)', color: 'var(--accent2)', maxHeight: '120px', overflow: 'auto' }}
          >
            {token}
          </pre>
          <button
            onClick={() => setShow(false)}
            className="mt-2 text-xs mono"
            style={{ color: 'var(--muted)' }}
          >
            hide
          </button>
        </div>
      )}
    </Card>
  )
}
