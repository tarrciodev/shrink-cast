import chalk from 'chalk'
import { JobResult } from '@shrinkcast/shared'

export function printReport(result: JobResult): void {
  const reduction = result.reductionPercent.toFixed(2)
  let color = chalk.red
  
  if (result.reductionPercent > 30) {
    color = chalk.green
  } else if (result.reductionPercent > 10) {
    color = chalk.yellow
  }

  console.log(`
${chalk.bold('--- ShrinkCast Report ---')}
Job ID:    ${result.jobId}
Input:     ${result.inputFile} (${(result.inputSize / 1024 / 1024).toFixed(2)} MB)
Output:    ${result.outputFile} (${(result.outputSize / 1024 / 1024).toFixed(2)} MB)
Reduction: ${color(reduction + '%')}
Time:      ${result.elapsed.toFixed(2)}s
Codec:     ${result.codec}
Profile:   ${result.profile}
  `)
}
