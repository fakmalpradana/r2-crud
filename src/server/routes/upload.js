import { Router } from 'express'
import multer from 'multer'
import { uploadBuffer } from '../../r2/upload.js'

const router = Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 },
})

router.post('/', upload.array('files'), async (req, res) => {
  try {
    const prefix = req.body.prefix ?? ''
    const results = []
    for (const file of req.files) {
      const key = prefix ? `${prefix}/${file.originalname}` : file.originalname
      results.push(await uploadBuffer(file.buffer, key, file.mimetype))
    }
    res.json(results)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
