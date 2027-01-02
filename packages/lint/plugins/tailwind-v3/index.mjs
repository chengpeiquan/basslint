import { createRequire } from 'node:module'
import plugin from 'eslint-plugin-better-tailwindcss'
import { getDefaultSelectors } from 'eslint-plugin-better-tailwindcss/api/defaults'
import { getClassifier } from './classifier.mjs'

const fromPlugin = createRequire(
  import.meta.resolve('eslint-plugin-better-tailwindcss'),
)
const { createRuleListener } = fromPlugin('../utils/rule.js')
const { getExactClassLocation, isConcatenatedLeft, isConcatenatedRight } =
  fromPlugin('../utils/utils.js')

const checkLiteral = (context, literal, classify) => {
  const seen = new Map()
  const matches = Array.from(literal.content.matchAll(/\S+/gu))
  if (matches.length < 2) return
  if (isConcatenatedLeft(literal)) matches.shift()
  if (isConcatenatedRight(literal)) matches.pop()
  if (matches.length < 2) return
  for (const { 0: name, index } of matches) {
    const signature = classify(name)
    if (!signature) continue
    const previous = seen.get(signature.key)
    if (!previous) {
      seen.set(signature.key, name)
      continue
    }
    if (previous === name) continue
    context.report({
      loc: getExactClassLocation(literal, index, index + name.length),
      message: `Conflicting classes: "${previous}" and "${name}" set ${signature.properties}.`,
    })
  }
}

const conflicts = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const settings = context.settings['better-tailwindcss']
    const selectors = settings.selectors ?? getDefaultSelectors()
    let classify
    const reported = new Set()
    return createRuleListener(
      context,
      { options: { selectors } },
      (_, literals) => {
        for (const literal of literals) {
          const start = literal.range[0]
          if (reported.has(start) || !/\S\s+\S/u.test(literal.content)) continue
          reported.add(start)
          classify ??= getClassifier(settings.cwd, settings.tailwindConfig)
          checkLiteral(context, literal, classify)
        }
      },
    )
  },
}

export default {
  meta: plugin.meta,
  rules: { ...plugin.rules, 'no-conflicting-classes': conflicts },
}
