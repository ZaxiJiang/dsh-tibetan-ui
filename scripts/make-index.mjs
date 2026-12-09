#!/usr/bin/env node
/**
 * Generate the market index (format 1) in docs/index.json from package.json.
 *
 * Usage:
 *   node scripts/make-index.mjs                 # npm source, current version
 *   node scripts/make-index.mjs --source git    # pin to the current commit
 *   node scripts/make-index.mjs --source git --stamp 1765000000
 *
 * Publish the npm package first when using the npm source; run this after the
 * version bump. The timestamp defaults to now; pass --stamp to reuse the
 * actual publish time.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const args = process.argv.slice(2)
const sourceFlag = args.includes('--source') ? args[args.indexOf('--source') + 1] : 'npm'
const stampIndex = args.indexOf('--stamp')
const publishTimestamp = stampIndex >= 0 ? Number(args[stampIndex + 1]) : Math.floor(Date.now() / 1000)
const ownerFlag = args.includes('--owner') ? args[args.indexOf('--owner') + 1] : undefined

const repositoryUrl = (pkg.repository?.url ?? '').replace(/^git\+/, '').replace(/\.git$/, '').replace('OWNER', ownerFlag ?? 'OWNER')
if (!/^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(repositoryUrl)) {
  console.error('package.json repository.url must be https://github.com/<owner>/<repo>')
  process.exit(1)
}
if (repositoryUrl.includes('OWNER')) {
  console.error('Replace OWNER in package.json (and README/index) with your GitHub username first.')
  process.exit(1)
}

const iconSvg = readFileSync(join(root, 'icon.svg'))
const icon = `data:image/svg+xml;base64,${iconSvg.toString('base64')}`
if (Buffer.from(icon.split(',')[1], 'base64').length > 32 * 1024) {
  console.error('icon.svg exceeds the 32 KiB inline icon limit')
  process.exit(1)
}

let source
if (sourceFlag === 'git') {
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    console.error('Could not read the current commit; commit your changes first.')
    process.exit(1)
  }
  source = { type: 'git', url: `${repositoryUrl}.git`, commit }
} else {
  source = { type: 'npm' }
}

const index = {
  format: 1,
  title: {
    en: 'Tibetan UI for DeepSeek Harness',
    zh: 'DSH 藏文界面',
    bo: 'DSH བོད་ཡིག་ངོས་འདྲ',
  },
  description: {
    en: 'A Tibetan language pack for the DeepSeek Harness Web UI.',
    zh: 'DeepSeek Harness Web 界面的藏文语言包。',
    bo: 'DeepSeek Harness Web ངོས་འདྲའི་བོད་ཡིག་སྐད་ཆའི་ཐུམ་སྒྲིག',
  },
  metadata: {
    categories: {
      locale: { title: { en: 'Language & locale', zh: '语言与区域', bo: 'སྐད་ཡིག་དང་ས་ཁུལ' } },
    },
    labels: {
      tibetan: { title: { en: 'Tibetan', zh: '藏文', bo: 'བོད་ཡིག' } },
      interface: { title: { en: 'Full interface', zh: '全界面', bo: 'ངོས་འདྲ་ཆ་ཚང' } },
    },
    sortKeys: {},
  },
  plugins: [
    {
      name: pkg.name,
      title: { en: 'Tibetan UI', zh: '藏文界面', bo: 'བོད་ཡིག་ངོས་འདྲ' },
      description: {
        en: 'Switches the whole Web UI to Tibetan: 66 dictionaries and 2,900 translated strings, from the sidebar and settings to chat, plugins, schedules, trajectory and document previews.',
        zh: '把整个 Web 界面切换为藏文：66 个词典、2900 条译文，覆盖侧栏、设置、聊天、插件、日程、轨迹与文档预览。',
        bo: 'Web ངོས་འདྲ་ཆ་ཚང་བོད་ཡིག་ཏུ་བསྒྱུར་བ། ཚིག་མཛོད་ 66 དང་ཡིག་ཐོ་ 2900 བསྒྱུར་ཡོད།',
      },
      icon,
      author: pkg.author,
      homepage: repositoryUrl,
      repository: { url: repositoryUrl },
      metadata: {
        category: 'locale',
        keywords: ['tibetan', 'locale', 'i18n', 'interface'],
        labels: ['tibetan', 'interface'],
      },
      versions: [
        {
          version: pkg.version,
          publishTimestamp,
          source,
          engines: pkg.engines?.dsh ? { dsh: pkg.engines.dsh } : {},
        },
      ],
    },
  ],
}

const target = join(root, 'docs', 'index.json')
writeFileSync(target, `${JSON.stringify(index, null, 2)}\n`, 'utf8')
console.log(`wrote ${target}`)
console.log(`plugin ${pkg.name}@${pkg.version} · source ${source.type}${source.type === 'git' ? ` · ${source.commit.slice(0, 7)}` : ''}`)
console.log('After publishing, enable GitHub Pages (main /docs) so the index URL is reachable.')
