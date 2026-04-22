import { DeleteObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3'
import { getClient } from './client.js'

export async function deleteObject(key) {
  const { s3, bucket } = getClient()
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
  return { key, status: 'deleted' }
}

export async function deleteObjects(keys) {
  const { s3, bucket } = getClient()
  const results = []
  for (let i = 0; i < keys.length; i += 1000) {
    const batch = keys.slice(i, i + 1000)
    const res = await s3.send(new DeleteObjectsCommand({
      Bucket: bucket,
      Delete: { Objects: batch.map(k => ({ Key: k })) },
    }))
    const failed = new Set((res.Errors ?? []).map(e => e.Key))
    results.push(...batch.map(k => ({ key: k, status: failed.has(k) ? 'failed' : 'deleted' })))
  }
  return results
}
