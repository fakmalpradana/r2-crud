import { Router } from 'express'
import { listObjects } from '../../r2/list.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const objects = await listObjects(req.query.prefix || undefined)
    res.json(objects)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
