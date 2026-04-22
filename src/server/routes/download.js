import { Router } from 'express'
const router = Router()
router.get('/:key(*)', (_req, res) => res.json({}))
export default router
