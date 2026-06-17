import type { Request, Response, NextFunction } from 'express'
import { and, eq } from 'drizzle-orm'
import { db } from '../db'
import { memberships } from '../db/schema'

export async function requireOrg(req: Request, res: Response, next: NextFunction) {
  const orgId = req.headers['x-org-id'] as string | undefined
  if (!orgId) return res.status(403).json({ error: 'No active organization selected' })

  const [membership] = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, req.userId), eq(memberships.organizationId, orgId)))
    .limit(1)

  if (!membership) return res.status(403).json({ error: 'Not a member of this organization' })

  req.orgId = orgId
  req.orgRole = membership.role
  next()
}
