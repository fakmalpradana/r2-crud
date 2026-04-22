import chalk from 'chalk'
import ora from 'ora'
import { listObjects } from '../../r2/list.js'
import { deleteObject, deleteObjects } from '../../r2/delete.js'

export function registerDelete(program) {
  program
    .command('delete [key]')
    .description('Delete a file or batch of files from R2')
    .option('--batch', 'delete all objects matching prefix')
    .option('--prefix <prefix>', 'prefix for batch delete')
    .option('--confirm', 'required for batch delete (action is irreversible)')
    .action(async (key, opts) => {
      if (opts.batch) {
        if (!opts.prefix) {
          console.error(chalk.red('--prefix is required for --batch delete'))
          process.exit(1)
        }
        if (!opts.confirm) {
          console.error(chalk.red('--confirm is required for batch delete — this action is irreversible'))
          process.exit(1)
        }
        const spinner = ora(`Finding objects with prefix "${opts.prefix}"...`).start()
        try {
          const objects = await listObjects(opts.prefix)
          if (objects.length === 0) {
            spinner.warn('No objects found matching prefix')
            return
          }
          spinner.text = `Deleting ${objects.length} object(s)...`
          const keys = objects.map(o => o.key)
          await deleteObjects(keys)
          spinner.succeed(`Deleted ${keys.length} object(s)`)
          keys.forEach(k => console.log(chalk.red(`  ✗ ${k}`)))
        } catch (err) {
          spinner.fail('Batch delete failed')
          console.error(chalk.red(err.message))
          process.exit(1)
        }
      } else {
        if (!key) {
          console.error(chalk.red('<key> argument is required for single delete'))
          process.exit(1)
        }
        const spinner = ora(`Deleting "${key}"...`).start()
        try {
          await deleteObject(key)
          spinner.succeed(chalk.green(`Deleted: ${key}`))
        } catch (err) {
          spinner.fail('Delete failed')
          console.error(chalk.red(err.message))
          process.exit(1)
        }
      }
    })
}
