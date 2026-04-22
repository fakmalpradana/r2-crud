import { HeadObjectCommand } from '@aws-sdk/client-s3'
import { s3, bucket } from './client.js'

export async function getObjectInfo(key) {
  const res = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
  return {
    key,
    size: res.ContentLength,
    lastModified: res.LastModified,
    etag: res.ETag,
    contentType: res.ContentType,
  }
}
