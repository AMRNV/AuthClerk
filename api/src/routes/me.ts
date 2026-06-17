import { Router } from 'express'
import { requireOrg } from '../middleware/require-org'

export const meRouter = Router()

// GET /api/me — returns the signed-in user plus their active org/role.
// Every future route (projects, stages, reports, materials) should follow
// this pattern: requireOrg first, then read from req.
meRouter.get('/', requireOrg, (req, res) => {
  res.json({
    user: { id: req.userId },
    organizationId: req.orgId,
    role: req.orgRole,
  })
})
