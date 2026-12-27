import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import * as plugin from '../index.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPOSITORY = 'https://github.com/LXD-8/dsh-deai-writing'

function read(relativePath) {
  return readFileSync(path.join(ROOT, relativePath), 'utf8')
}

test('manifest identifies the GitHub repository and exposes runtime resources', () => {
  const manifest = JSON.parse(read('package.json'))

  assert.equal(manifest.name, 'dsh-deai-writing')
  assert.equal(manifest.type, 'module')
  assert.equal(manifest.main, 'index.js')
  assert.equal(manifest.icon, './icon.svg')
  assert.equal(manifest.repository.type, 'git')
  assert.equal(manifest.repository.url, `git+${REPOSITORY}.git`)
  assert.equal(manifest.homepage, `${REPOSITORY}#readme`)
  assert.equal(manifest.bugs.url, `${REPOSITORY}/issues`)
  assert.equal(typeof manifest.engines.dsh, 'string')
  assert.ok(manifest.engines.dsh.length > 0)

  assert.deepEqual(manifest.exports, {
    '.': './index.js',
    './locale/*.json': './locale/*.json',
    './icon': './icon.svg',
    './package.json': './package.json',
  })
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')

  for (const required of ['index.js', 'cordis.patch.yml', 'locale/*.json', 'skills', 'icon.svg', 'README.md', 'LICENSE']) {
    assert.ok(manifest.files.includes(required), `files must include ${required}`)
  }
  for (const file of ['index.js', 'cordis.patch.yml', 'locale/en.json', 'locale/zh.json', 'skills/deai-writing.md', 'icon.svg', 'README.md', 'LICENSE']) {
    assert.ok(existsSync(path.join(ROOT, file)), `missing packaged file ${file}`)
  }
  assert.ok(statSync(path.join(ROOT, 'skills')).isDirectory())
})

test('patch inserts the plugin row under the package name', () => {
  const manifest = JSON.parse(read('package.json'))
  const patch = read(manifest.dsh.bundle.patch)

  assert.match(patch, /^\s*- insert:/m)
  assert.match(patch, /^\s*(?:-\s+)?id: dsh-deai-writing$/m)
  assert.match(patch, /^\s*(?:-\s+)?name: '?dsh-deai-writing'?$/m)
})

test('locale metadata is plain, descriptive text in both languages', () => {
  for (const locale of ['en', 'zh']) {
    const metadata = JSON.parse(read(`locale/${locale}.json`)).meta
    assert.equal(typeof metadata.title, 'string')
    assert.ok(metadata.title.trim().length > 0)
    assert.equal(typeof metadata.description, 'string')
    assert.ok(metadata.description.trim().length > 20)
    assert.doesNotMatch(metadata.title, /https?:\/\/|<|>/)
    assert.doesNotMatch(metadata.description, /https?:\/\/|<|>/)
  }
})

test('icon and skill body are usable packaged resources', () => {
  const icon = readFileSync(path.join(ROOT, 'icon.svg'))
  const iconText = icon.toString('utf8')

  assert.ok(icon.byteLength <= 256 * 1024)
  assert.match(iconText, /^<svg\b[^>]*\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
  assert.match(iconText, /<\/svg>\s*$/)

  const skill = read('skills/deai-writing.md')
  assert.match(skill, /^# 去 AI 味写作/m)
  assert.match(skill, /^## 要求事项/m)
  assert.match(skill, /^### 内容与表达/m)
  assert.match(skill, /^### 一致性与格式/m)
  assert.match(skill, /^### 篇幅与改动边界/m)
  assert.match(skill, /^## 翻译审查/m)
  assert.match(skill, /^## 界面文案/m)
  assert.match(skill, /^## 工作方式/m)
  assert.doesNotMatch(skill, /^## (通用要求|信息底线|输出约定|交付前核对|翻译与界面文案)$/m)
})

test('universal writing requirements cover completeness, quality, consistency and space constraints', () => {
  const skill = read('skills/deai-writing.md')
  const general = skill.split(/^## 翻译审查$/m)[0]

  for (const rule of [
    '**准确完整**',
    '不漏关键信息',
    '不改变原意',
    '**不凭空增补**',
    '不加原文没有',
    '**简明扼要，表达自然**',
    '用词专业、得体',
    '产品名和必要缩写可以保留原文',
    '术语一致，写法统一',
    '大小写、标点、空格统一',
    '空间受限时适当缩短',
    '关键限定、否定、数字、术语和占位符不能删',
    '完整说明留在提示、帮助文本或正文里',
    '占位符、变量、参数顺序、格式说明、标识符和结构化数据保持原样',
    '**非必要不改**',
  ]) {
    assert.ok(general.includes(rule), `universal requirements must include ${rule}`)
  }
  assert.ok(!general.includes('准确、专业、简洁、自然'), 'requirements must not repeat equivalent qualities')
})

test('translation review adds source-language checks on top of universal requirements', () => {
  const skill = read('skills/deai-writing.md')
  const translation = skill.split(/^## 翻译审查$/m)[1].split(/^## /m)[0]

  assert.match(translation, /要求事项/)
  assert.match(translation, /对照源语言/)
  for (const rule of ['**漏译**', '**错译**', '**增译**', '**避免翻译腔**']) {
    assert.ok(translation.includes(rule), `translation review must include ${rule}`)
  }
})

test('apply registers the packaged skill and forwards its disposer to the effect', () => {
  const expectedContent = read('skills/deai-writing.md')
  const registrations = []
  const effects = []
  let disposeCalls = 0
  const dispose = () => {
    disposeCalls += 1
  }

  plugin.apply({
    effect(setup) {
      const cleanup = setup()
      effects.push(cleanup)
      return cleanup
    },
    skills: {
      register(definition) {
        registrations.push(definition)
        return dispose
      },
    },
  })

  assert.equal(plugin.name, 'dsh-deai-writing')
  assert.deepEqual(plugin.inject, ['skills'])
  assert.equal(registrations.length, 1)
  const [registration] = registrations
  assert.equal(registration.name, 'deai-writing')
  assert.equal(registration.source, 'runtime')
  assert.equal(registration.provider, 'dsh-deai-writing')
  assert.equal(registration.content, expectedContent)
  assert.ok(registration.description.length > 20)
  assert.ok(registration.whenToUse.length > 20)
  assert.deepEqual(registration.resourceBase, {
    kind: 'directory',
    path: path.join(ROOT, 'skills') + path.sep,
  })
  assert.deepEqual(effects, [dispose])

  effects[0]()
  assert.equal(disposeCalls, 1)
})
