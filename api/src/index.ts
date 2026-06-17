import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { requireAuth } from './middleware/auth'
import { meRouter } from './routes/me'
import { orgsRouter } from './routes/orgs'

const app = express()

app.use(cors({ origin: process.env.WEB_APP_URL ?? 'http://localhost:5173' }))
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.use('/api/me', requireAuth, meRouter)
app.use('/api/orgs', requireAuth, orgsRouter)

const port = process.env.PORT ? Number(process.env.PORT) : 3001
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
