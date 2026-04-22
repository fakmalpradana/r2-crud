import { Router } from 'express'
import multer from 'multer'
import { uploadBuffer } from '../../r2/upload.js'

const router = Router()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } })

router.put('/:key(*)', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'file is required' })
    }
    const key = req.params.key
    const result = await uploadBuffer(req.file.buffer, key, req.file.mimetype)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
