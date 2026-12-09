// Build tibetan-ui/client.js from dictionaries.json.
//
// dictionaries.json is the translation source: a map of locale namespace ->
// { english key: Tibetan value }. The generated client.js is the shipped
// artifact; run this file after editing the JSON:
//   node build-client.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const packageJson = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'))
const dictionaries = JSON.parse(readFileSync(join(here, 'dictionaries.json'), 'utf8'))

const q = JSON.stringify

const sections = Object.entries(dictionaries).map(([namespace, dict]) => {
  const entries = Object.entries(dict).map(([key, value]) => `    ${q(key)}: ${q(value)},`)
  return `  ${q(namespace)}: {\n${entries.join('\n')}\n  },`
})

const source = `/**
 * Tibetan (བོད་ཡིག) language pack for the Web UI.
 *
 * Generated from dictionaries.json by build-client.mjs — edit the JSON, not
 * this file. The locale service registers a selectable language (bo, fallback
 * en) and per-namespace dictionaries; keys without a Tibetan entry fall back
 * to the shipped English dictionary. A scoped stylesheet appends a
 * Tibetan-capable font while <html lang> is bo; the locale service owns that
 * attribute.
 */

// Keep the shipped interface face first and append Tibetan coverage after it:
// Latin text keeps its design typeface, and only glyphs the default stack lacks
// (Tibetan) fall through to these. Windows ships Microsoft Himalaya, macOS
// ships Kailasa, and Linux commonly has Noto or Jomolhari.
const TIBETAN_FONT_STACK = [
  'var(--dsh-font-family-text-default)',
  '"Microsoft Himalaya"',
  '"Kailasa"',
  '"Noto Serif Tibetan"',
  '"Noto Sans Tibetan"',
  '"Jomolhari"',
  '"BabelStone Tibetan"',
].join(', ')

const STYLE_TEXT = [
  "html[lang='bo'] body {",
  \`  --dsh-font-family-text: \${TIBETAN_FONT_STACK};\`,
  '}',
].join('\\n')

const DICTIONARIES = {
${sections.join('\n\n')}
}

window.__ModuleLoader__.load({
  id: ${q(packageJson.name)},
  factory(require) {
    function apply(ctx) {
      // The language definition and the dictionaries may register in either
      // order; the locale service re-publishes its catalog on both.
      ctx.effect(
        () => ctx.locale.addLanguage({ id: 'bo', label: 'བོད་ཡིག (Tibetan)', fallback: 'en' }),
        'tibetan-ui: language',
      )
      for (const namespace of Object.keys(DICTIONARIES)) {
        ctx.effect(
          () => ctx.locale.register(namespace, 'bo', DICTIONARIES[namespace]),
          \`tibetan-ui: \${namespace} dictionary\`,
        )
      }
      // Font selection rides <html lang>, which the locale service owns, so the
      // rule disappears on its own when another language becomes active.
      ctx.effect(() => {
        const style = document.createElement('style')
        style.dataset.dshTibetanUi = ''
        style.textContent = STYLE_TEXT
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'tibetan-ui: font stack')
    }

    return { inject: ['locale'], apply }
  },
})
`

writeFileSync(join(here, 'client.js'), source, 'utf8')

const entries = Object.values(dictionaries).reduce((sum, dict) => sum + Object.keys(dict).length, 0)
console.log(`client.js: ${Object.keys(dictionaries).length} dictionaries, ${entries} entries`)
