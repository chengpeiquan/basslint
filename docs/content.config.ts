import type { DocsContentConfig } from '@blackwork/docs'

const group = (en: string, zh: string, paths: string[]) => ({
  type: 'group' as const,
  label: { en, zh },
  items: paths.map((href) => ({ type: 'item' as const, href })),
})

const sidebar = [
  group('Get started', '开始使用', [
    '/guide',
    '/guide/vite-plus',
    '/guide/editor',
  ]),
  group('Configuration', '配置', [
    '/guide/presets',
    '/guide/cli',
    '/guide/typescript',
    '/guide/tailwindcss',
  ]),
  group('Content checks', '内容检查', ['/guide/json', '/guide/markdown']),
  group('Rules', '规则', ['/rules']),
  group('Readability', '可读性', ['/rules/guard-clause-braces']),
  group('Project structure', '工程结构', [
    '/rules/no-flat-directory',
    '/rules/no-unlayered-large-file',
    '/rules/layer-directory',
  ]),
]

export const docsContentConfig = {
  root: 'contents',
  defaultLocale: 'en',
  locales: {
    en: { code: 'en', lang: 'en-US', label: 'English' },
    zh: { code: 'zh', lang: 'zh-CN', label: '简体中文' },
  },
  sections: {
    guide: { layout: 'docs', sidebar },
    rules: { layout: 'docs', sidebar },
  },
} satisfies DocsContentConfig
