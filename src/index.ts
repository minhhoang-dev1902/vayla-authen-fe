import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { PrivyClient } from '@privy-io/server-auth'

dotenv.config()

// ─── Privy Server Client ─────────────────────────────────────────────────────
const privy = new PrivyClient(
  process.env.PRIVY_APP_ID!,
  process.env.PRIVY_APP_SECRET!
)

console.log('privy', privy)

// ─── Express App ─────────────────────────────────────────────────────────────
const app = express()

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }))
app.use(express.json())

// ─── Auth Middleware ──────────────────────────────────────────────────────────
/**
 * Lấy Bearer token từ header → verify bằng Privy SDK
 * Kết quả (userId, user object) gắn vào req để các route dùng
 */
async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing Bearer token' })
  }

  const token = authHeader.split(' ')[1]
  console.log('token', token)
  try {
    // verifyAuthToken: kiểm tra chữ ký JWT của Privy, trả về claims
    const verifiedClaims = await privy.verifyAuthToken(token)


    // Lấy thông tin đầy đủ của user (linked accounts, wallets, email...)
    const user = await privy.getUser(verifiedClaims.userId)

    console.log('user', user)
    console.log('verifiedClaims', verifiedClaims)

    // Gắn vào request để route handler dùng
    ;(req as any).privyUserId = verifiedClaims.userId
    ;(req as any).privyUser = user

    next()
  } catch (err) {
    console.error('Auth failed:', err)
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// Health check (public)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

/**
 * GET /api/me  — trả về profile của user hiện tại
 * Frontend gọi ngay sau khi login để hiển thị dashboard
 */
app.get('/api/me', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).privyUser

  // Tách các linked accounts theo type
  const googleAccount = user.linkedAccounts?.find(
    (a: any) => a.type === 'google_oauth'
  )
  const walletAccounts = user.linkedAccounts?.filter(
    (a: any) => a.type === 'wallet'
  )

  res.json({
    id: user.id,
    createdAt: user.createdAt,
    google: googleAccount
      ? {
          email: googleAccount.email,
          name: googleAccount.name,
          subject: googleAccount.subject,
        }
      : null,
    wallets: walletAccounts?.map((w: any) => ({
      address: w.address,
      chainType: w.chainType,
      walletClientType: w.walletClientType,
    })),
    hasWallet: walletAccounts?.length > 0,
  })
})

/**
 * POST /api/protected  — ví dụ endpoint protected
 * Chỉ user đã xác thực mới vào được
 */
app.post('/api/protected', requireAuth, (req: Request, res: Response) => {
  const userId = (req as any).privyUserId
  const user = (req as any).privyUser

  const walletAddresses = user.linkedAccounts
    ?.filter((a: any) => a.type === 'wallet')
    .map((a: any) => a.address)

  res.json({
    message: 'You accessed a protected endpoint!',
    userId,
    walletAddresses: walletAddresses || [],
    serverTime: new Date().toISOString(),
    // Giả lập dữ liệu on-chain bạn có thể query từ đây
    mockOnChainData: {
      tokenBalance: '1337.00',
      nftsOwned: 3,
    },
  })
})

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`\n🚀 Backend running at http://localhost:${PORT}`)
  console.log(`   Health: http://localhost:${PORT}/health`)
  console.log(`   Auth:   POST /api/me (requires Privy token)\n`)
})
