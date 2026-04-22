import { Router } from 'express'
import { getObjectStream } from '../../r2/download.js'

const router = Router()

router.get('/:key(*)', async (req, res) => {
  try {
    const key = req.params.key
    const { body, contentType } = await getObjectStream(key)
    const filename = encodeURIComponent(key.split('/').pop())
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${filename}`)
    if (contentType) res.setHeader('Content-Type', contentType)
    body.pipe(res)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
