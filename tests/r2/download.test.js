import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mockClient } from 'aws-sdk-client-mock'
import { S3Client, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3'
import { Readable } from 'stream'
import { existsSync, rmSync } from 'fs'

const s3Mock = mockClient(S3Client)

beforeEach(() => {
  s3Mock.reset()
  vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
  vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
  vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
  vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')
})

describe('downloadFile', () => {
  it('writes stream to output path and returns metadata', async () => {
    s3Mock.on(GetObjectCommand).resolves({ Body: Readable.from(['hello world']) })
    const { downloadFile } = await import('../../src/r2/download.js')
    const outPath = '/tmp/r2-dl-test.txt'
    const result = await downloadFile('test.txt', outPath)
    expect(result).toEqual({ key: 'test.txt', outputPath: outPath })
    expect(existsSync(outPath)).toBe(true)
    rmSync(outPath)
  })
})

describe('downloadFolder', () => {
  it('downloads all objects under prefix to outputDir', async () => {
    s3Mock.on(ListObjectsV2Command).resolves({
      Contents: [{ Key: 'docs/a.txt', Size: 5, LastModified: new Date('2024-01-01'), ETag: '"x"' }],
      IsTruncated: false,
    })
    s3Mock.on(GetObjectCommand, { Key: 'docs/a.txt' }).resolves({
      Body: Readable.from(['content']),
    })
    const { downloadFolder } = await import('../../src/r2/download.js')
    const results = await downloadFolder('docs/', '/tmp/r2-folder-test')
    expect(results).toHaveLength(1)
    expect(results[0].key).toBe('docs/a.txt')
    rmSync('/tmp/r2-folder-test', { recursive: true, force: true })
  })
})
