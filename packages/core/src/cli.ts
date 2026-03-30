#!/usr/bin/env node
import { Command } from 'commander'
import path from 'path'
import fs from 'fs'
import { probe } from './probe.js'
import { ShrinkQueue } from './queue.js'
import { printReport } from './report.js'
import { ProfileName } from '@shrinkcast/shared'
import { watchFolder } from './watcher.js'
import ora from 'ora'

const program = new Command()

program
  .name('shrinkcast')
  .description('High performance video compression CLI')
  .version('0.0.0')

program.command('compress')
  .argument('<file>', 'File to compress')
  .option('-p, --profile <name>', 'Compression profile', 'high')
  .option('-o, --output <path>', 'Output directory')
  .action(async (file, options) => {
    const queue = new ShrinkQueue()
    const outputDir = options.output || path.dirname(file)
    
    const spinner = ora(`Probing ${file}...`).start()
    try {
      const info = await probe(file)
      spinner.text = `Compressing ${file} with profile ${options.profile}...`
      
      queue.on('job:done', (result) => {
        spinner.succeed(`Done: ${file}`)
        printReport(result)
        process.exit(0)
      })

      queue.on('job:failed', (error) => {
        spinner.fail(`Failed: ${file} - ${error.reason}`)
        process.exit(1)
      })

      queue.add([file], options.profile as ProfileName, outputDir)
    } catch (err: any) {
      spinner.fail(`Error: ${err.message}`)
      process.exit(1)
    }
  })

program.command('probe')
  .argument('<file>', 'File to probe')
  .action(async (file) => {
    try {
      const result = await probe(file)
      console.log(JSON.stringify(result, null, 2))
    } catch (err: any) {
      console.error(err.message)
      process.exit(1)
    }
  })

program.command('watch')
  .argument('<folder>', 'Folder to watch')
  .option('-p, --profile <name>', 'Compression profile', 'high')
  .option('-o, --output <path>', 'Output directory')
  .action((folder, options) => {
    const queue = new ShrinkQueue()
    const outputDir = options.output || path.join(folder, 'shrunk')
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir)
    
    console.log(`Watching ${folder}...`)
    watchFolder(folder, outputDir, options.profile as ProfileName, queue)
  })

program.parse()
