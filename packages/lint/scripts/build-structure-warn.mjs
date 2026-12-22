import { writeFileSync } from 'node:fs'
import structure from '../presets/structure.json' with { type: 'json' }

const rules = Object.fromEntries(
  Object.entries(structure.rules).map(([name, rule]) => [
    name,
    Array.isArray(rule) ? ['warn', ...rule.slice(1)] : 'warn',
  ]),
)
const json = JSON.stringify({ ...structure, rules }, null, 2)
writeFileSync(
  new URL('../presets/structure-warn.json', import.meta.url),
  `${json}\n`,
)
writeFileSync(
  new URL('../presets/structure-warn.d.ts', import.meta.url),
  `declare const preset: ${json}\nexport default preset\n`,
)
