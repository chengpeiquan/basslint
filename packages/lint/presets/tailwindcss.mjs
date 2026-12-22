import { fileURLToPath } from 'node:url'
import plugin from 'eslint-plugin-better-tailwindcss'

const pluginPath = fileURLToPath(
  import.meta.resolve('eslint-plugin-better-tailwindcss'),
)
const exactClass = (name) => `^${name.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}$`

export const tailwindcss = ({ entryPoint, whitelist = [] }) => ({
  oxlint: {
    jsPlugins: [pluginPath],
    settings: { 'better-tailwindcss': { entryPoint } },
    rules: {
      ...plugin.configs.recommended.rules,
      'better-tailwindcss/enforce-consistent-class-order': 'off',
      'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
      'better-tailwindcss/no-unknown-classes': [
        'error',
        { ignore: whitelist.map(exactClass) },
      ],
    },
  },
  oxfmt: {
    sortTailwindcss: {
      stylesheet: entryPoint,
      functions: ['cn', 'clsx', 'cva'],
    },
  },
})
