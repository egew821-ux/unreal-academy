import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import passport from 'passport'
import { createExpressMiddleware } from '@trpc/server/adapters/express'
import { pool } from './db'
import { findSessionUser, makeGoogleStrategy, upsertGoogleUser, type SessionUser } from './auth'
import { appRouter } from './router'

declare module 'express-session' {
  interface SessionData { passport?: { user: string } }
}

const required = ['DATABASE_URL', 'SESSION_SECRET'] as const
const isProduction = process.env.NODE_ENV === 'production'
const missing = [...required.filter(name => !process.env[name]), ...(isProduction && !process.env.BOOTSTRAP_ADMIN_EMAIL ? ['BOOTSTRAP_ADMIN_EMAIL'] : [])]
if (missing.length) {
  console.error(`Backend did not start. Set required environment variables: ${missing.join(', ')}`)
  process.exit(1)
}

const app = express()
const port = Number(process.env.PORT ?? 4000)
if (isProduction) app.set('trust proxy', 1)

app.disable('x-powered-by')
app.use(express.json({ limit: '1mb', strict: true }))
app.use(express.urlencoded({ extended: false, limit: '16kb' }))
app.use(session({
  name: 'ua.sid',
  store: new (connectPgSimple(session))({ pool, tableName: 'sessions', createTableIfMissing: true, pruneSessionInterval: 60 * 15 }),
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 1000 * 60 * 60 * 24 * 14 },
}))
app.use(passport.initialize())
app.use(passport.session())

passport.serializeUser((user, done) => done(null, (user as SessionUser).id))
passport.deserializeUser((id: string, done) => {
  findSessionUser(id).then(user => done(null, user ?? false)).catch(() => done(null, false))
})

const hasGoogle = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
if (hasGoogle) passport.use('google', makeGoogleStrategy(upsertGoogleUser))

app.get('/api/health', async (_req, res) => {
  try { await pool.query('select 1'); res.json({ ok: true }) }
  catch { res.status(503).json({ ok: false, message: 'Sunucu veritabanına bağlanamıyor.' }) }
})
app.get('/api/session', (req, res) => res.json({ authenticated: req.isAuthenticated(), user: req.user ?? null, googleConfigured: hasGoogle }))
app.get('/auth/google', (req, res, next) => {
  if (!hasGoogle) { res.status(503).json({ message: 'Google OAuth ayarlanmamış. Yerel çalışma alanı kullanılabilir.' }); return }
  passport.authenticate('google', { scope: ['email', 'profile'], prompt: 'select_account' })(req, res, next)
})
app.get('/auth/google/callback', (req, res, next) => {
  if (!hasGoogle) { res.redirect('/'); return }
  passport.authenticate('google', { failureRedirect: '/?auth=failed' }, (error: unknown, user: SessionUser | false) => {
    if (error || !user) { res.redirect('/?auth=failed'); return }
    req.logIn(user, loginError => {
      if (loginError) { res.redirect('/?auth=failed'); return }
      res.redirect('/')
    })
  })(req, res, next)
})
app.post('/auth/logout', (req, res) => {
  req.logout(error => {
    if (error) { res.status(500).json({ message: 'Çıkış yapılamadı.' }); return }
    req.session.destroy(() => { res.clearCookie('ua.sid'); res.status(204).end() })
  })
})

app.use('/trpc', createExpressMiddleware({ router: appRouter, createContext: ({ req }) => ({ user: (req.user as SessionUser | undefined) ?? null }) }))
if (isProduction) {
  const webRoot = path.resolve(process.cwd(), 'dist')
  app.use(express.static(webRoot, { index: false, maxAge: '1y', immutable: true }))
  app.get('/{*path}', (req, res) => {
    if (/^\/(api|auth|trpc)(\/|$)/.test(req.path)) {
      res.status(404).json({ message: 'İstek adresi bulunamadı.' })
      return
    }
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(webRoot, 'index.html'))
  })
}
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const candidate = error as { status?: number; type?: string }
  if (candidate.type === 'entity.too.large') { res.status(413).json({ message: 'İstek içeriği izin verilen boyutu aşıyor.' }); return }
  console.error('Request failed', { status: candidate.status ?? 500, type: candidate.type ?? 'request_error' })
  res.status(candidate.status ?? 500).json({ message: 'İstek tamamlanamadı. Daha sonra tekrar dene.' })
})

const server = app.listen(port, () => console.info(`Unreal Academy API listening on ${port}`))
const close = () => { server.close(() => { void pool.end().finally(() => process.exit(0)) }) }
process.on('SIGINT', close)
process.on('SIGTERM', close)
