#!/usr/bin/env node
/**
 * 上游同步检查
 *
 * 60s 上游（vikiboss/60s）偶尔会修复数据源；这个脚本列出「基线之后上游改了哪些与接口
 * 行为相关的文件」，发版前跑一次即可判断需不需要同步。
 *
 * 用法：
 *   node scripts/upstream-check.mjs              # 用本地已有的 upstream 引用
 *   node scripts/upstream-check.mjs --fetch      # 先 git fetch --tags upstream
 *   node scripts/upstream-check.mjs --base v2.54.2
 *
 * 基线优先级：--base 参数 > 与本地 package.json 版本同名的上游 tag（v<version>）
 * > HEAD 与 upstream/main 的 merge-base。
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REMOTE = 'upstream'
const UPSTREAM_BRANCH = 'upstream/main'

// 影响接口行为的路径；改这里等于改「关心的范围」
const WATCHED_PATHS = [
  'src/modules',
  'src/routes.ts',
  'src/app.ts',
  'src/common.ts',
  'src/config.ts',
  'src/middlewares',
]

const argv = process.argv.slice(2)
const flag = (name) => argv.includes(name)
const option = (name) => {
  const i = argv.indexOf(name)
  return i >= 0 && i + 1 < argv.length ? argv[i + 1] : ''
}

function git(args, { allowFail = false } = {}) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  } catch (error) {
    if (allowFail) return ''
    const detail = error.stderr ? String(error.stderr).trim() : error.message
    throw new Error('git ' + args.join(' ') + ' 失败：' + detail)
  }
}

function fail(message) {
  console.error('✖ ' + message)
  process.exit(1)
}

function readVersion() {
  try {
    return JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')).version || ''
  } catch {
    return ''
  }
}

function pickBase() {
  const explicit = option('--base')
  if (explicit) {
    if (!git(['rev-parse', '--verify', '--quiet', explicit + '^{commit}'], { allowFail: true })) {
      fail('找不到基线 ' + explicit + '（先执行 node scripts/upstream-check.mjs --fetch？）')
    }
    return { ref: explicit, label: '手动指定 ' + explicit }
  }

  const version = readVersion()
  const tag = 'v' + version
  if (version && git(['rev-parse', '--verify', '--quiet', tag + '^{commit}'], { allowFail: true })) {
    return { ref: tag, label: '上游 tag ' + tag + '（= 本地版本 ' + version + '）' }
  }

  const mergeBase = git(['merge-base', 'HEAD', UPSTREAM_BRANCH], { allowFail: true })
  if (!mergeBase) fail('无法计算 HEAD 与 ' + UPSTREAM_BRANCH + ' 的 merge-base，确认已配置 ' + REMOTE + ' 远端')
  return {
    ref: mergeBase,
    label: 'merge-base ' + mergeBase.slice(0, 7) + '（没有与版本号 ' + (version || '?') + ' 同名的上游 tag）',
  }
}

if (!git(['remote', 'get-url', REMOTE], { allowFail: true })) {
  fail('没有名为 ' + REMOTE + ' 的远端，先执行：git remote add ' + REMOTE + ' https://github.com/vikiboss/60s.git')
}

if (flag('--fetch')) {
  console.log('→ git fetch --tags ' + REMOTE)
  git(['fetch', '--tags', REMOTE])
}

if (!git(['rev-parse', '--verify', '--quiet', UPSTREAM_BRANCH], { allowFail: true })) {
  fail('本地没有 ' + UPSTREAM_BRANCH + '，先执行 node scripts/upstream-check.mjs --fetch')
}

const { ref: base, label } = pickBase()
const range = base + '..' + UPSTREAM_BRANCH
const commits = git(['log', '--format=%h%x09%ad%x09%s', '--date=short', range, '--', ...WATCHED_PATHS])
const total = git(['rev-list', '--count', range], { allowFail: true })

console.log('')
console.log('60s 上游同步检查')
console.log('  基线：' + label)
console.log('  对比：' + range + '（共 ' + (total || '?') + ' 个提交）')
console.log('')

if (!commits) {
  console.log('✓ 基线之后上游没有改动接口相关文件。')
  console.log('')
} else {
  const lines = commits.split('\n').filter(Boolean)
  console.log('⚠ 基线之后上游有 ' + lines.length + ' 个接口相关提交：')
  console.log('')
  for (const line of lines) {
    const [hash, date, subject] = line.split('\t')
    const files = git(['show', '--name-only', '--format=', hash]).split('\n').filter(Boolean).slice(0, 6)
    console.log('  ' + hash + '  ' + date + '  ' + subject)
    for (const file of files) console.log('      ' + file)
    console.log('')
  }
  console.log('查看单个提交：git show <hash>')
  console.log('完整 diff：git diff ' + range + ' -- ' + WATCHED_PATHS.join(' '))
  console.log('')
}

// 上游有、本地没有的模块文件（可能是上游新增，也可能只是目录结构不同，需人工判断）
const upstreamFiles = git(['ls-tree', '-r', '--name-only', UPSTREAM_BRANCH, '--', 'src/modules'])
  .split('\n')
  .filter((file) => file.endsWith('.ts'))
const localFiles = new Set(git(['ls-files', '--', 'src/modules']).split('\n').filter(Boolean))
const missing = upstreamFiles.filter((file) => !localFiles.has(file))

if (missing.length > 0) {
  console.log('ℹ 上游有 ' + missing.length + ' 个 src/modules 文件在本地不存在（上游新增，或本地结构不同）：')
  for (const file of missing.slice(0, 20)) console.log('      ' + file)
  console.log('')
}

console.log('提示：同步完成后把 package.json 的 version 改成上游最新版本号，下次就会用新的 tag 当基线。')
