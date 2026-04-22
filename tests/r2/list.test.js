import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mockClient } from 'aws-sdk-client-mock'
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3'

const s3Mock = mockClient(S3Client)

beforeEach(() => {
  s3Mock.reset()
  vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
  vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
  vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
  vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')
})

describe('listObjects', () => {
  it('returns mapped objects from R2', async () => {
    s3Mock.on(ListObjectsV2Command).resolves({
      Contents: [
        { Key: 'file.txt', Size: 100, LastModified: new Date('2024-01-01'), ETag: '"abc"' },
      ],
      IsTruncated: false,
    })
    const { listObjects } = await import('../../src/r2/list.js')
    const result = await listObjects()
    expect(result).toEqual([
      { key: 'file.txt', size: 100, lastModified: new Date('2024-01-01'), etag: '"abc"' },
    ])
  })

  it('filters by prefix', async () => {
    s3Mock.on(ListObjectsV2Command, { Prefix: 'docs/' }).resolves({
      Contents: [{ Key: 'docs/readme.md', Size: 50, LastModified: new Date('2024-01-02'), ETag: '"def"' }],
      IsTruncated: false,
    })
    const { listObjects } = await import('../../src/r2/list.js')
    const result = await listObjects('docs/')
    expect(result[0].key).toBe('docs/readme.md')
  })

  it('handles empty bucket', async () => {
    s3Mock.on(ListObjectsV2Command).resolves({ Contents: undefined, IsTruncated: false })
    const { listObjects } = await import('../../src/r2/list.js')
    const result = await listObjects()
    expect(result).toEqual([])
  })
})
