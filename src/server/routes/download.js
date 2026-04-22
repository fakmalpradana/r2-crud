import { Router } from 'express'
import { getClient } from '../../r2/client.js'
import { GetObjectCommand } from '@aws-sdk/client-s3'

const router = Router()

router.get('/:key(*)', async (req, res) => {
  try {
    const key = req.params.key
    const { s3, bucket } = getClient()
    const data = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))
    res.setHeader('Content-Disposition', `attachment; filename="${key.split('/').pop()}"`)
    if (data.ContentType) res.setHeader('Content-Type', data.ContentType)
    data.Body.pipe(res)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
