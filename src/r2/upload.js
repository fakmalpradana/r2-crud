import { createReadStream } from 'fs'
import { readdir } from 'fs/promises'
import { join, relative, sep } from 'path'
import { Readable } from 'stream'
import { Upload } from '@aws-sdk/lib-storage'
import { getClient } from './client.js'

async function uploadStream(body, key, contentType) {
  const { s3, bucket } = getClient()
  const up = new Upload({
    client: s3,
    params: {
      Bucket: bucket,
      Key: key,
      Body: body,
      ...(contentType && { ContentType: contentType }),
    },
  })
  await up.done()
  return { key, status: 'uploaded' }
}

export async function uploadFile(localPath, key) {
  return uploadStream(createReadStream(localPath), key)
}

export async function uploadBuffer(buffer, key, contentType) {
  return uploadStream(Readable.from(buffer), key, contentType)
}

export async function uploadFolder(localDir, prefix) {
  const results = []
  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        await walk(fullPath)
      } else {
        const rel = relative(localDir, fullPath)
        const s3Key = prefix ? `${prefix}/${rel.split(sep).join('/')}` : rel.split(sep).join('/')
        results.push(await uploadFile(fullPath, s3Key))
      }
    }
  }
  await walk(localDir)
  return results
}
