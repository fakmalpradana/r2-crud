import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mockClient } from 'aws-sdk-client-mock'
import { S3Client } from '@aws-sdk/client-s3'

const s3Mock = mockClient(S3Client)

beforeEach(() => {
  s3Mock.reset()
  vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
  vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
  vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
  vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')
})

describe('uploadBuffer', () => {
  it('uploads a buffer and returns key + status', async () => {
    s3Mock.onAnyCommand().resolves({})
    const { uploadBuffer } = await import('../../src/r2/upload.js')
    const result = await uploadBuffer(Buffer.from('hello'), 'test.txt', 'text/plain')
    expect(result).toEqual({ key: 'test.txt', status: 'uploaded' })
  })
})

describe('uploadFolder', () => {
  it('walks directory and uploads each file with prefix/relPath key', async () => {
    s3Mock.onAnyCommand().resolves({})
    const { mkdirSync, writeFileSync, rmSync } = await import('fs')
    const { join } = await import('path')
    const tmpDir = '/tmp/r2-upload-test'
    mkdirSync(join(tmpDir, 'sub'), { recursive: true })
    writeFileSync(join(tmpDir, 'a.txt'), 'a')
    writeFileSync(join(tmpDir, 'sub', 'b.txt'), 'b')

    const { uploadFolder } = await import('../../src/r2/upload.js')
    const results = await uploadFolder(tmpDir, 'prefix')
    const keys = results.map(r => r.key).sort()
    expect(keys).toContain('prefix/a.txt')
    expect(keys).toContain('prefix/sub/b.txt')

    rmSync(tmpDir, { recursive: true })
  })
})
