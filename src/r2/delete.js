import { DeleteObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3'
import { s3, bucket } from './client.js'

export async function deleteObject(key) {
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
  return { key, status: 'deleted' }
}

export async function deleteObjects(keys) {
  const results = []
  for (let i = 0; i < keys.length; i += 1000) {
    const batch = keys.slice(i, i + 1000)
    await s3.send(new DeleteObjectsCommand({
      Bucket: bucket,
      Delete: { Objects: batch.map(k => ({ Key: k })) },
    }))
    results.push(...batch.map(k => ({ key: k, status: 'deleted' })))
  }
  return results
}
