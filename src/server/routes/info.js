import { Router } from 'express'
import { getObjectInfo } from '../../r2/info.js'

const router = Router()

router.get('/:key(*)', async (req, res) => {
  try {
    const info = await getObjectInfo(req.params.key)
    res.json(info)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
