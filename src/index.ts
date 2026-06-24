#!/usr/bin/env node
import { program } from 'commander'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import chalk from 'chalk'
import ora from 'ora'
import { reviewCode } from './reviewer.js'
import { loadConfig } from './config.js'

function readStdin(): Promise<string> {
  return new Promise((res) => {
    let data = ''
    process.stdin.setEncoding('utf-8')
    process.stdin.on('data', (chunk) => (data += chunk))
    process.stdin.on('end', () => res(data))
  })
}

function printBanner() {
  console.log()
  console.log(chalk.bold.cyan('  ██████╗ ██████╗ ██████╗ ███████╗██████╗ ██████╗  ██████╗ ██████╗ ███████╗'))
  console.log(chalk.bold.cyan('  ██╔════╝██╔═══██╗██╔══██╗██╔════╝██╔══██╗██╔══██╗██╔═══██╗██╔══██╗██╔════╝'))
  console.log(chalk.bold.cyan('  ██║     ██║   ██║██║  ██║█████╗  ██████╔╝██████╔╝██║   ██║██████╔╝█████╗  '))
  console.log(chalk.bold.cyan('  ██║     ██║   ██║██║  ██║██╔══╝  ██╔═══╝ ██╔══██╗██║   ██║██╔══██╗██╔══╝  '))
  console.log(chalk.bold.cyan('  ╚██████╗╚██████╔╝██████╔╝███████╗██║     ██║  ██║╚██████╔╝██████╔╝███████╗'))
  console.log(chalk.bold.cyan('   ╚═════╝ ╚═════╝ ╚═════╝ ╚══════╝╚═╝     ╚═╝  ╚═╝ ╚═════╝ ╚═════╝ ╚══════╝'))
  console.log()
  console.log(chalk.dim('  ⚡ AI Code Linter powered by Groq — faster than any linter you\'ve used'))
  console.log()
}

program
  .name('codeprobe')
  .description('AI code linter powered by Groq — catches bugs, security issues & logic flaws instantly')
  .version('1.0.0')
  .argument('[file]', 'File to review (or pipe code via stdin)')
  .option('-k, --key <key>', 'Groq API key (or set GROQ_API_KEY env var)')
  .option('-l, --language <lang>', 'Language hint (e.g. typescript, python)')
  .option('-s, --style <style>', 'Review style: strict | balanced | relaxed (default: balanced)')
  .addHelpText('after', `
Examples:
  $ codeprobe app.ts
  $ codeprobe utils.py --style strict
  $ cat index.js | codeprobe
  $ git diff --staged | codeprobe --language typescript
  $ codeprobe app.ts --key gsk_xxxx

Config file (.codeprobe.yml in project root):
  language: typescript
  style: strict
  rules:
    - no unused variables
    - always handle promise rejections
  focus:
    - security
    - performance
  `)
  .action(async (file: string | undefined, opts) => {
    printBanner()

    const apiKey = opts.key || process.env.GROQ_API_KEY
    if (!apiKey) {
      console.error(chalk.red('  ✗ Groq API key required.'))
      console.error(chalk.dim('    Use --key <key> or set GROQ_API_KEY environment variable'))
      console.error(chalk.dim('    Get your free key at: https://console.groq.com'))
      console.log()
      process.exit(1)
    }

    let code = ''

    if (file) {
      const filePath = resolve(file)
      if (!existsSync(filePath)) {
        console.error(chalk.red(`  ✗ File not found: ${filePath}`))
        process.exit(1)
      }
      code = readFileSync(filePath, 'utf-8')
    } else if (!process.stdin.isTTY) {
      code = await readStdin()
    } else {
      program.help()
    }

    if (!code.trim()) {
      console.error(chalk.red('  ✗ No code provided.'))
      process.exit(1)
    }

    const config = loadConfig()

    if (opts.language) config.language = opts.language
    if (opts.style) config.style = opts.style as 'strict' | 'balanced' | 'relaxed'
    if (!config.style) config.style = 'balanced'

    console.log(chalk.bold('  File:    ') + chalk.white(file || 'stdin'))
    console.log(chalk.bold('  Language:') + chalk.white(` ${config.language || 'auto-detect'}`))
    console.log(chalk.bold('  Style:   ') + chalk.white(` ${config.style}`))
    if (config.rules?.length) {
      console.log(chalk.bold('  Rules:   ') + chalk.white(` ${config.rules.length} custom rules loaded`))
    }
    console.log()

    const spinner = ora({
      text: chalk.cyan('Probing your code with Groq AI...'),
      color: 'cyan'
    }).start()

    try {
      const review = await reviewCode(code, config, apiKey)
      spinner.succeed(chalk.green('Analysis complete!'))
      console.log()
      console.log(chalk.bold.cyan('  ' + '─'.repeat(58)))
      const lines = review.split('\n')
      for (const line of lines) {
        console.log('  ' + line)
      }
      console.log(chalk.bold.cyan('  ' + '─'.repeat(58)))
      console.log()
    } catch (err: unknown) {
      spinner.fail(chalk.red('Analysis failed'))
      const message = err instanceof Error ? err.message : String(err)
      console.error(chalk.red(`  ✗ ${message}`))
      process.exit(1)
    }
  })

program.parse()
