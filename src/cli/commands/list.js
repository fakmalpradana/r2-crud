import chalk from 'chalk'
import ora from 'ora'
import { listObjects } from '../../r2/list.js'
import { formatSize } from '../utils/format.js'

export function registerList(program) {
  program
    .command('list')
    .description('List objects in the R2 bucket')
    .option('--prefix <prefix>', 'filter by prefix')
    .action(async (opts) => {
      const spinner = ora('Fetching objects...').start()
      try {
        const objects = await listObjects(opts.prefix)
        spinner.stop()
        if (objects.length === 0) {
          console.log(chalk.yellow('No objects found.'))
          return
        }
        console.table(
          objects.map(o => ({
            Key: o.key,
            Size: formatSize(o.size),
            Modified: o.lastModified?.toISOString().split('T')[0] ?? '—',
            ETag: o.etag,
          }))
        )
        console.log(chalk.green(`\n${objects.length} object(s) found.`))
      } catch (err) {
        spinner.fail('Failed to list objects')
        console.error(chalk.red(err.message))
        process.exit(1)
      }
    })
}
