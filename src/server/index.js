import 'dotenv/config'
import express from 'express'
import { fileURLToPath } from 'url'
import { join, dirname } from 'path'
import { existsSync } from 'fs'
import objectsRouter from './routes/objects.js'
import uploadRouter from './routes/upload.js'
import downloadRouter from './routes/download.js'
import updateRouter from './routes/update.js'
import deleteRouter from './routes/delete.js'
import infoRouter from './routes/info.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

export const app = express()
app.use(express.json())

app.use('/api/objects', objectsRouter)
app.use('/api/upload', uploadRouter)
app.use('/api/download', downloadRouter)
app.use('/api/update', updateRouter)
app.use('/api/delete', deleteRouter)
app.use('/api/info', infoRouter)

const distDir = join(__dirname, '../../dist')
if (existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get('*', (_req, res) => res.sendFile(join(distDir, 'index.html')))
}

const PORT = process.env.PORT ?? 4000
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`R2 Manager running at http://localhost:${PORT}`))
}
