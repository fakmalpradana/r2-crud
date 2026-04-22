import { existsSync } from 'fs'
import { basename } from 'path'
import chalk from 'chalk'
import ora from 'ora'
import { uploadFile, uploadFolder } from '../../r2/upload.js'

export function registerUpload(program) {
  program
    .command('upload <source>')
    .description('Upload a file or folder to R2')
    .option('--batch', 'upload source directory recursively')
    .option('--prefix <prefix>', 'key prefix (defaults to folder/file name)')
    .option('--key <key>', 'override key for single file upload')
    .action(async (source, opts) => {
      if (!existsSync(source)) {
        console.error(chalk.red(`Source not found: ${source}`))
        process.exit(1)
      }
      if (opts.batch) {
        const prefix = opts.prefix ?? basename(source)
        const spinner = ora(`Uploading folder "${source}" with prefix "${prefix}"...`).start()
        try {
          const results = await uploadFolder(source, prefix)
          spinner.succeed(`Uploaded ${results.length} file(s)`)
          results.forEach(r => console.log(chalk.green(`  ✓ ${r.key}`)))
        } catch (err) {
          spinner.fail('Batch upload failed')
          console.error(chalk.red(err.message))
          process.exit(1)
        }
      } else {
        const key = opts.key ?? basename(source)
        const spinner = ora(`Uploading "${key}"...`).start()
        try {
          await uploadFile(source, key)
          spinner.succeed(chalk.green(`Uploaded: ${key}`))
        } catch (err) {
          spinner.fail('Upload failed')
          console.error(chalk.red(err.message))
          process.exit(1)
        }
      }
    })
}
