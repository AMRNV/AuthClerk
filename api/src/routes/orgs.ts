import { Router } from 'express'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { db } from '../db'
import { organizations, memberships } from '../db/schema'

export const orgsRouter = Router()

// GET /api/orgs — list all orgs the signed-in user belongs to.
orgsRouter.get('/', async (req, res) => {
  const rows = await db
    .select({
      id: organizations.id,
      name: organizations.name,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .where(eq(memberships.userId, req.userId))

  res.json(rows)
})

// POST /api/orgs — create a new org; caller becomes its admin.
orgsRouter.post('/', async (req, res) => {
  const { name } = req.body
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' })
  }

  const orgId = randomUUID()
  const membershipId = randomUUID()

  await db.insert(organizations).values({ id: orgId, name: name.trim() })
  await db.insert(memberships).values({
    id: membershipId,
    organizationId: orgId,
    userId: req.userId,
    role: 'admin',
  })

  res.status(201).json({ id: orgId, name: name.trim() })
})
