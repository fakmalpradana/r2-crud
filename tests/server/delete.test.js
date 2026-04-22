import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'

vi.mock('../../src/r2/delete.js', () => ({ deleteObjects: vi.fn() }))
vi.mock('dotenv/config', () => ({}))
vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')

describe('DELETE /api/delete', () => {
  it('deletes specified keys', async () => {
    const { deleteObjects } = await import('../../src/r2/delete.js')
    deleteObjects.mockResolvedValue([{ key: 'a.txt', status: 'deleted' }])
    const { app } = await import('../../src/server/index.js')
    const res = await request(app)
      .delete('/api/delete')
      .send({ keys: ['a.txt'] })
    expect(res.status).toBe(200)
    expect(res.body[0].status).toBe('deleted')
  })

  it('returns 400 if keys is not an array or is empty', async () => {
    const { app } = await import('../../src/server/index.js')
    const res = await request(app)
      .delete('/api/delete')
      .send({ keys: [] })
    expect(res.status).toBe(400)
  })
})
