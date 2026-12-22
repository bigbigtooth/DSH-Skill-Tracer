#!/usr/bin/env node
/**
 * 生成 client.js（纯 JS、无构建工具）。
 *
 *   node scripts/build-client.mjs
 *
 * 结构：ModuleLoader 包装 + factory 内依次拼接 client.src/*.js，
 * 并把 src/ui/ui.css + src/ui/embed.css 以字符串常量注入（CSS_TEXT），
 * 把 client.src/locales/{en,zh}.json 注入成 UI 字典（ST_STRINGS）。
 */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'client.src')
const out = join(root, 'client.js')
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))

const files = (await readdir(srcDir)).filter((f) => f.endsWith('.js')).sort()
if (!files.length) throw new Error('client.src 为空')

const parts = []
for (const file of files) {
  const code = await readFile(join(srcDir, file), 'utf8')
  parts.push(`/* ==== client.src/${file} ==== */\n${code.trim()}\n`)
}

const css = [
  await readFile(join(root, 'src/ui/ui.css'), 'utf8'),
  await readFile(join(root, 'src/ui/embed.css'), 'utf8'),
].join('\n')

/* UI 字典：JSON 是单一事实来源，构建时校验 en / zh 键集一致后注入 bundle */
const locales = ['en', 'zh']
const strings = {}
for (const id of locales) {
  strings[id] = JSON.parse(await readFile(join(srcDir, 'locales', id + '.json'), 'utf8'))
}
const enKeys = Object.keys(strings.en).sort()
const zhKeys = Object.keys(strings.zh).sort()
const missingZh = enKeys.filter((k) => !Object.hasOwn(strings.zh, k))
const extraZh = zhKeys.filter((k) => !Object.hasOwn(strings.en, k))
if (missingZh.length || extraZh.length) {
  throw new Error('locale 键不一致：zh 缺 ' + missingZh.join(', ') + '；zh 多 ' + extraZh.join(', '))
}

const banner = `/**
 * Skill Tracer — Client 半（浏览器）。
 * 由 scripts/build-client.mjs 生成，请修改 client.src/*.js、client.src/locales/*.json 与 src/ui/*.css 后重新生成。
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-skill-tracer',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const CSS_TEXT = ${JSON.stringify(css)}
    const ST_STRINGS = ${JSON.stringify(strings)}

`

const footer = `
  },
})
`

const body = parts.join('\n').replaceAll('__ST_VERSION__', pkg.version)
await writeFile(out, banner + body + footer, 'utf8')

const kb = (Buffer.byteLength(banner + body + footer) / 1024).toFixed(1)
console.log('client.js 生成完成：' + files.length + ' 个源文件 · ' + kb + ' KB · css ' + (css.length / 1024).toFixed(1) + ' KB · UI 文案 ' + enKeys.length + ' 条')
