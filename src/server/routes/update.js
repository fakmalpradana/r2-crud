import { Router } from 'express'
const router = Router()
router.put('/:key(*)', (_req, res) => res.json({}))
export default router
