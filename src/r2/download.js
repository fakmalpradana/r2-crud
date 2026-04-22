import { createWriteStream } from 'fs'
import { mkdir } from 'fs/promises'
import { join, dirname } from 'path'
import { pipeline } from 'stream/promises'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getClient } from './client.js'
import { listObjects } from './list.js'

export async function getObjectStream(key) {
  const { s3, bucket } = getClient()
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))
  return { body: res.Body, contentType: res.ContentType }
}

export async function downloadFile(key, outputPath) {
  const { s3, bucket } = getClient()
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))
  await mkdir(dirname(outputPath), { recursive: true })
  await pipeline(res.Body, createWriteStream(outputPath))
  return { key, outputPath }
}

export async function downloadFolder(prefix, outputDir) {
  const objects = await listObjects(prefix)
  const results = []
  for (const obj of objects) {
    if (!obj.key.startsWith(prefix)) {
      throw new Error(`Key "${obj.key}" does not start with prefix "${prefix}"`)
    }
    const relativePath = obj.key.slice(prefix.length).replace(/^\//, '')
    const outputPath = join(outputDir, relativePath)
    results.push(await downloadFile(obj.key, outputPath))
  }
  return results
}
