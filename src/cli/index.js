#!/usr/bin/env node
import 'dotenv/config'
import { program } from 'commander'
import { registerList } from './commands/list.js'
import { registerUpload } from './commands/upload.js'
import { registerDownload } from './commands/download.js'
import { registerDelete } from './commands/delete.js'
import { registerInfo } from './commands/info.js'

program
  .name('r2')
  .description('Cloudflare R2 CRUD CLI')
  .version('1.0.0')

registerList(program)
registerUpload(program)
registerDownload(program)
registerDelete(program)
registerInfo(program)

program.parse()
