import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mockClient } from 'aws-sdk-client-mock'
import { S3Client, DeleteObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3'

const s3Mock = mockClient(S3Client)

beforeEach(() => {
  s3Mock.reset()
  vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
  vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
  vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
  vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')
})

describe('deleteObject', () => {
  it('sends DeleteObjectCommand and returns key + status', async () => {
    s3Mock.on(DeleteObjectCommand).resolves({})
    const { deleteObject } = await import('../../src/r2/delete.js')
    const result = await deleteObject('file.txt')
    expect(result).toEqual({ key: 'file.txt', status: 'deleted' })
  })
})

describe('deleteObjects', () => {
  it('sends DeleteObjectsCommand for multiple keys', async () => {
    s3Mock.on(DeleteObjectsCommand).resolves({})
    const { deleteObjects } = await import('../../src/r2/delete.js')
    const result = await deleteObjects(['a.txt', 'b.txt'])
    expect(result).toEqual([
      { key: 'a.txt', status: 'deleted' },
      { key: 'b.txt', status: 'deleted' },
    ])
  })
})
