import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'

vi.mock('../../src/r2/upload.js', () => ({ uploadBuffer: vi.fn() }))
vi.mock('dotenv/config', () => ({}))
vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')

describe('POST /api/upload', () => {
  it('uploads files and returns results', async () => {
    const { uploadBuffer } = await import('../../src/r2/upload.js')
    uploadBuffer.mockResolvedValue({ key: 'test.txt', status: 'uploaded' })
    const { app } = await import('../../src/server/index.js')
    const res = await request(app)
      .post('/api/upload')
      .attach('files', Buffer.from('hello'), 'test.txt')
    expect(res.status).toBe(200)
    expect(res.body[0].status).toBe('uploaded')
  })
})
