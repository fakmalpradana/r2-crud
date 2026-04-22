import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mockClient } from 'aws-sdk-client-mock'
import { S3Client, HeadObjectCommand } from '@aws-sdk/client-s3'

const s3Mock = mockClient(S3Client)

beforeEach(() => {
  s3Mock.reset()
  vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
  vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
  vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
  vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')
})

describe('getObjectInfo', () => {
  it('returns metadata from HeadObjectCommand', async () => {
    s3Mock.on(HeadObjectCommand).resolves({
      ContentLength: 1024,
      LastModified: new Date('2024-01-01'),
      ETag: '"abc"',
      ContentType: 'text/plain',
    })
    const { getObjectInfo } = await import('../../src/r2/info.js')
    const result = await getObjectInfo('file.txt')
    expect(result).toEqual({
      key: 'file.txt',
      size: 1024,
      lastModified: new Date('2024-01-01'),
      etag: '"abc"',
      contentType: 'text/plain',
    })
  })
})
