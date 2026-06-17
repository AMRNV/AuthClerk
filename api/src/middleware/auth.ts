import type { Request, Response, NextFunction } from 'express'
import { createClient } from '@supabase/supabase-js'
import { db } from '../db'
import { users } from '../db/schema'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Not signed in' })

  const { data: { user }, error } = await supabase.auth.getUser(token)
  if (error || !user) return res.status(401).json({ error: 'Not signed in' })

  // Lazily sync the user into our own table so domain tables can join against it.
  await db
    .insert(users)
    .values({ id: user.id, email: user.email! })
    .onConflictDoUpdate({ target: users.id, set: { email: user.email! } })

  req.userId = user.id
  next()
}
