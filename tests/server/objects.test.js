import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/r2/list.js', () => ({ listObjects: vi.fn() }))
vi.mock('dotenv/config', () => ({}))
vi.stubEnv('R2_BUCKET_NAME', 'test-bucket')
vi.stubEnv('R2_ENDPOINT', 'https://test.r2.cloudflarestorage.com')
vi.stubEnv('R2_ACCESS_KEY_ID', 'key')
vi.stubEnv('R2_SECRET_ACCESS_KEY', 'secret')

describe('GET /api/objects', () => {
  it('returns object list from R2', async () => {
    const { listObjects } = await import('../../src/r2/list.js')
    listObjects.mockResolvedValue([{ key: 'a.txt', size: 100, lastModified: new Date('2024-01-01'), etag: '"abc"' }])
    const { app } = await import('../../src/server/index.js')
    const res = await request(app).get('/api/objects')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].key).toBe('a.txt')
  })

  it('passes prefix query param to listObjects', async () => {
    const { listObjects } = await import('../../src/r2/list.js')
    listObjects.mockResolvedValue([])
    const { app } = await import('../../src/server/index.js')
    await request(app).get('/api/objects?prefix=docs/')
    expect(listObjects).toHaveBeenCalledWith('docs/')
  })

  it('returns 500 on R2 error', async () => {
    const { listObjects } = await import('../../src/r2/list.js')
    listObjects.mockRejectedValue(new Error('R2 failure'))
    const { app } = await import('../../src/server/index.js')
    const res = await request(app).get('/api/objects')
    expect(res.status).toBe(500)
    expect(res.body.error).toBe('R2 failure')
  })
})
