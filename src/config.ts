import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import yaml from 'js-yaml'

export interface ReviewConfig {
  language?: string
  style?: 'strict' | 'relaxed' | 'balanced'
  rules?: string[]
  focus?: string[]
}

export function loadConfig(dir: string = process.cwd()): ReviewConfig {
  const configPath = join(dir, '.codeprobe.yml')
  if (!existsSync(configPath)) return {}
  try {
    const content = readFileSync(configPath, 'utf-8')
    return (yaml.load(content) as ReviewConfig) || {}
  } catch {
    return {}
  }
}

export function buildSystemPrompt(config: ReviewConfig): string {
  let prompt = `You are CodeProbe — an expert AI code linter and reviewer. Analyze the provided code deeply and return structured, actionable feedback.

Format your response EXACTLY like this (use emojis as shown):

## 🔍 Summary
One sentence overview of the code quality.

## 🚨 Issues Found
List each issue with severity level:
- 🔴 [Critical] Description (line X if known)
- 🟡 [Warning] Description (line X if known)
- 🔵 [Info] Description (line X if known)

If no issues: write "✅ No major issues found."

## 💡 Suggestions
- Concrete, actionable improvements with examples where helpful

## 🛡️ Security
Any security concerns or "✅ No security issues detected."

## ⚡ Performance
Any performance concerns or "✅ Looks good."

## 🏆 Score
X/10 — one line reason`

  if (config.language) prompt += `\n\nTarget language: ${config.language}`
  if (config.style === 'strict') prompt += '\nBe very strict and thorough. Flag everything.'
  if (config.style === 'relaxed') prompt += '\nFocus only on significant issues, skip minor style issues.'
  if (config.style === 'balanced') prompt += '\nBalance strictness with practicality.'
  if (config.rules?.length) {
    prompt += `\n\nEnforce these custom rules strictly:\n${config.rules.map(r => `- ${r}`).join('\n')}`
  }
  if (config.focus?.length) {
    prompt += `\n\nPay extra attention to: ${config.focus.join(', ')}`
  }

  return prompt
}
