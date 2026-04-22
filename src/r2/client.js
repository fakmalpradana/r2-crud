import { S3Client } from '@aws-sdk/client-s3'

let _s3, _bucket

export function getClient() {
  if (!_s3) {
    const required = ['R2_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME']
    for (const key of required) {
      if (!process.env[key]) throw new Error(`Missing required env var: ${key}`)
    }
    _s3 = new S3Client({
      region: 'auto',
      endpoint: process.env.R2_ENDPOINT,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    })
    _bucket = process.env.R2_BUCKET_NAME
  }
  return { s3: _s3, bucket: _bucket }
}
