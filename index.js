import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SKILL_NAME = 'deai-writing'
const PROVIDER = 'dsh-deai-writing'
const SKILL_TEXT = readFileSync(
  fileURLToPath(new URL('./skills/deai-writing.md', import.meta.url)),
  'utf8',
)
const RESOURCE_BASE = Object.freeze({
  kind: 'directory',
  path: fileURLToPath(new URL('./skills/', import.meta.url)),
})

export const name = PROVIDER
export const inject = ['skills']

/**
 * Register the packaged deai-writing instructions as a runtime skill.
 * The registry owns catalog invalidation and disposal when this plugin unloads.
 */
export function apply(ctx) {
  ctx.effect(() =>
    ctx.skills.register({
      name: SKILL_NAME,
      description:
        'Polish Chinese or English prose, UI copy, docs, commit messages and translations without AI-sounding patterns. Use for 去 AI 味、润色、humanize, de-slop, or a bilingual translation review. Checks omissions, mistranslations and additions; keeps facts, numbers, limits and terminology intact, and keeps translation accurate, professional, concise, natural and consistent within space limits.',
      whenToUse:
        'Use when the user asks to remove AI tone, humanize writing, polish prose or UI copy, or review a translation for omissions, mistranslations, additions, tone, terminology, capitalization, punctuation, spacing or length limits.',
      source: 'runtime',
      provider: PROVIDER,
      content: SKILL_TEXT,
      resourceBase: RESOURCE_BASE,
    }),
  )
}
