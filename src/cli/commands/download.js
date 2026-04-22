import { basename, join } from 'path'
import chalk from 'chalk'
import ora from 'ora'
import { downloadFile, downloadFolder } from '../../r2/download.js'

export function registerDownload(program) {
  program
    .command('download [key]')
    .description('Download a file or batch of files from R2')
    .option('--batch', 'download all objects matching prefix')
    .option('--prefix <prefix>', 'prefix for batch download')
    .option('--out <path>', 'output path or directory', '.')
    .action(async (key, opts) => {
      if (opts.batch) {
        if (!opts.prefix) {
          console.error(chalk.red('--prefix is required for --batch download'))
          process.exit(1)
        }
        const spinner = ora(`Downloading prefix "${opts.prefix}"...`).start()
        try {
          const results = await downloadFolder(opts.prefix, opts.out)
          spinner.succeed(`Downloaded ${results.length} file(s)`)
          results.forEach(r => console.log(chalk.green(`  ✓ ${r.outputPath}`)))
        } catch (err) {
          spinner.fail('Batch download failed')
          console.error(chalk.red(err.message))
          process.exit(1)
        }
      } else {
        if (!key) {
          console.error(chalk.red('<key> argument is required for single file download'))
          process.exit(1)
        }
        const outPath = opts.out === '.' ? basename(key) : join(opts.out, basename(key))
        const spinner = ora(`Downloading "${key}"...`).start()
        try {
          await downloadFile(key, outPath)
          spinner.succeed(chalk.green(`Downloaded to: ${outPath}`))
        } catch (err) {
          spinner.fail('Download failed')
          console.error(chalk.red(err.message))
          process.exit(1)
        }
      }
    })
}
