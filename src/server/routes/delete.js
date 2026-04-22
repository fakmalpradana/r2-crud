import { Router } from 'express'
import { deleteObjects } from '../../r2/delete.js'

const router = Router()

router.delete('/', async (req, res) => {
  try {
    const { keys } = req.body
    if (!Array.isArray(keys) || keys.length === 0) {
      return res.status(400).json({ error: 'keys must be a non-empty array' })
    }
    const results = await deleteObjects(keys)
    res.json(results)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
