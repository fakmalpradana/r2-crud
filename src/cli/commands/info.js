import chalk from 'chalk'
import ora from 'ora'
import { getObjectInfo } from '../../r2/info.js'
import { formatSize } from '../utils/format.js'

export function registerInfo(program) {
  program
    .command('info <key>')
    .description('Show metadata for an R2 object')
    .action(async (key) => {
      const spinner = ora(`Fetching info for "${key}"...`).start()
      try {
        const info = await getObjectInfo(key)
        spinner.stop()
        console.log(chalk.bold(`\nObject: ${info.key}`))
        console.log(`  Size:          ${formatSize(info.size)}`)
        console.log(`  Last Modified: ${info.lastModified?.toISOString() ?? '—'}`)
        console.log(`  ETag:          ${info.etag ?? '—'}`)
        console.log(`  Content-Type:  ${info.contentType ?? '—'}`)
      } catch (err) {
        spinner.fail('Failed to fetch object info')
        console.error(chalk.red(err.message))
        process.exit(1)
      }
    })
}
