export interface TreeItem {
  name: string
  isDir?: boolean
  nested?: boolean
}

export interface InstallOption {
  command: string
  id: string
  label: string
}

export type MarkdownSegment =
  | { kind: 'space'; text: string; order: number }
  | { kind: 'text'; text: string; order?: never }

export type SupportLevel = 'native' | 'none' | 'partial'

export interface ComparisonCell {
  label: string
  level: SupportLevel
}

export interface ComparisonRow {
  basslint: ComparisonCell
  biome: ComparisonCell
  capability: string
  eslint: ComparisonCell
  oxc: ComparisonCell
}

export interface AddonCompareCard {
  afterLabel: string
  beforeLabel: string
  description: string
  diagnostic: string
  file: string
  href: string
  label: string
  linkLabel: string
  title: string
}

export interface HomeShowcaseContent {
  addons: {
    description: string
    label: string
    readability: AddonCompareCard
    tailwind: AddonCompareCard
    title: string
  }
  comparison: {
    columns: [string, string, string, string, string]
    description: string
    rows: ComparisonRow[]
    title: string
  }
  copiedLabel: string
  copyLabel: string
  cta: {
    description: string
    primaryHref: string
    primaryLabel: string
    secondaryHref: string
    secondaryLabel: string
    storyHref: string
    storyLabel: string
    title: string
  }
  installOptions: InstallOption[]
  overview: {
    codeLabel: string
    guideHref: string
    structureLabel: string
    markdownLabel: string
    jsonLabel: string
  }
  json: {
    change: string
    afterLabel: string
    afterReason: string
    afterLines: string[]
    beforeLabel: string
    beforeReason: string
    beforeLines: string[]
    description: string
    file: string
    href: string
    label: string
    linkLabel: string
    title: string
  }
  markdown: {
    afterLabel: string
    segments: MarkdownSegment[]
    countLabel: string
    spaceCount: number
    beforeLabel: string
    description: string
    href: string
    label: string
    linkLabel: string
    title: string
  }
  structure: {
    afterItems: TreeItem[]
    afterLabel: string
    beforeItems: TreeItem[]
    beforeLabel: string
    description: string
    diagnostic: string
    href: string
    label: string
    linkLabel: string
    root: string
    title: string
  }
}

const installOptions: InstallOption[] = [
  {
    id: 'npm',
    label: 'npm',
    command: 'npm install -D @bassist/lint',
  },
  {
    id: 'pnpm',
    label: 'pnpm',
    command: 'pnpm add -D @bassist/lint',
  },
  {
    id: 'vite-plus',
    label: 'Vite+',
    command: 'npm install -D @bassist/lint-vite-plus',
  },
]

const groups = [
  {
    name: 'components/',
    files: ['PlayerHeader.tsx', 'PlayerControls.tsx', 'PlayerSettings.tsx'],
  },
  {
    name: 'hooks/',
    files: ['usePlayer.ts', 'usePlayerHotkeys.ts', 'usePlayerProgress.ts'],
  },
  { name: 'utils/', files: ['formatDuration.ts', 'parseSubtitle.ts'] },
]
const rootFiles = ['constants.ts', 'types.ts', 'index.tsx'].map((name) => ({
  name,
}))
const beforeItems: TreeItem[] = [
  ...groups.flatMap((group) => group.files.map((name) => ({ name }))),
  ...rootFiles,
]
const afterItems: TreeItem[] = [
  ...groups.flatMap((group) => [
    { name: group.name, isDir: true },
    ...group.files.map((name) => ({ name, nested: true })),
  ]),
  ...rootFiles,
]

const diagnostic =
  '× bassist(no-flat-directory): 10 mixed source files in player/ (111 lines total, max 8 files). Group PlayerControls.tsx (100 lines) by responsibility, e.g. in components/.'

const markdownSegments: MarkdownSegment[] =
  '团队把项目从 Webpack 迁移到 Vite 之后，本地冷启动从 45 秒降到 3 秒以内。接着用 Oxlint 替换 ESLint，在 CI 里检查 1200 个 TSX 文件只需要 2 秒，比原来快了将近 20 倍。现在每次提交前都会跑一遍 Basslint，代码、JSON 词条和 Markdown 文档的格式问题，在合并之前就能发现。'
    .split(/( )/)
    .map((text, index) =>
      text === ' '
        ? { kind: 'space', text, order: Math.floor(index / 2) }
        : { kind: 'text', text },
    )

const spaceCount = markdownSegments.filter(
  ({ kind }) => kind === 'space',
).length

const translations = {
  play: '播放',
  pause: '暂停',
  next: '下一首',
  mute: '静音',
  previous: '上一首',
  volume: '音量',
  speed: '倍速',
  repeat: '重复播放',
  shuffle: '随机播放',
  queue: '播放队列',
  lyrics: '歌词',
  favorite: '收藏',
  share: '分享',
  download: '下载',
  settings: '设置',
  fullscreen: '全屏',
  captions: '字幕',
  quality: '画质',
  autoplay: '自动播放',
  stop: '停止',
  seek: '跳转',
  forward: '快进',
  rewind: '快退',
  loop: '循环',
}

type TranslationKey = keyof typeof translations

const diffLine = (sign: '+' | '-' | ' ', key: TranslationKey, last = false) => {
  const value = sign === '+' && key === 'speed' ? '播放速度' : translations[key]
  return `${sign}  "${key}": "${value}"${last ? '' : ','}`
}

const sortedKeys = (Object.keys(translations) as TranslationKey[]).sort()

const jsonExample = {
  file: 'locales/zh-CN.json',
  beforeLines: [
    ' {',
    diffLine('-', 'play'),
    diffLine('-', 'pause'),
    diffLine('-', 'next'),
    diffLine('-', 'mute'),
    diffLine('+', 'autoplay'),
    diffLine(' ', 'previous'),
    diffLine('-', 'volume'),
    diffLine('-', 'speed'),
    diffLine('-', 'repeat'),
    diffLine('+', 'mute'),
    diffLine('+', 'next'),
    diffLine('+', 'speed'),
    diffLine('+', 'seek'),
    diffLine('+', 'share'),
    diffLine('+', 'stop'),
    diffLine('+', 'rewind'),
    diffLine('+', 'pause'),
    diffLine(' ', 'shuffle'),
    diffLine('-', 'queue'),
    diffLine('+', 'forward'),
    diffLine('+', 'fullscreen'),
    diffLine('+', 'play'),
    diffLine('+', 'quality'),
    diffLine('+', 'download'),
    diffLine('+', 'repeat'),
    diffLine('+', 'captions'),
    diffLine(' ', 'lyrics'),
    diffLine(' ', 'favorite'),
    diffLine('-', 'share'),
    diffLine('-', 'download'),
    diffLine('+', 'queue'),
    diffLine(' ', 'settings'),
    diffLine('-', 'fullscreen'),
    diffLine('-', 'captions'),
    diffLine('-', 'quality'),
    diffLine('-', 'autoplay'),
    diffLine('-', 'stop'),
    diffLine('-', 'seek'),
    diffLine('-', 'forward'),
    diffLine('-', 'rewind'),
    diffLine('+', 'volume'),
    diffLine(' ', 'loop', true),
    ' }',
  ],
  afterLines: [
    ' {',
    ...sortedKeys.flatMap((key, index) => {
      const last = index === sortedKeys.length - 1
      return key === 'speed'
        ? [diffLine('-', key, last), diffLine('+', key, last)]
        : [diffLine(' ', key, last)]
    }),
    ' }',
  ],
}

const enContent: HomeShowcaseContent = {
  installOptions,
  overview: {
    codeLabel: 'JS / TS linting and formatting',
    guideHref: '/guide/',
    structureLabel: 'Folder layering · Files grouped into folders',
    markdownLabel: 'CJK Markdown · Spaces added',
    jsonLabel: 'i18n JSON · Diff for the same edit',
  },
  copyLabel: 'Copy command',
  copiedLabel: 'Copied',
  structure: {
    label: 'Folder layering',
    title: 'Keep feature folders layered',
    description:
      'Reports directories where components, hooks, and utilities pile up together and points to the subfolder each file belongs in.',
    root: 'src/player/',
    beforeLabel: 'Before',
    afterLabel: 'After',
    beforeItems,
    afterItems,
    diagnostic,
    href: '/rules/',
    linkLabel: 'Structure rules',
  },
  markdown: {
    label: 'CJK Markdown',
    title: 'Fix CJK and Latin spacing automatically',
    description:
      'Uses Rust AutoCorrect to insert spaces between Chinese text, Latin words, and numbers while skipping inline code and links.',
    beforeLabel: 'Before',
    afterLabel: 'After --fix',
    segments: markdownSegments,
    countLabel: '{count} spaces added',
    spaceCount,
    href: '/guide/markdown/',
    linkLabel: 'Markdown guide',
  },
  json: {
    label: 'i18n JSON',
    title: 'Sort locale keys naturally without noisy diffs',
    description:
      'Sorts JSON and JSONC keys in natural order, catches duplicate keys, and moves standalone comments along with their keys.',
    ...jsonExample,
    change: 'Change the translation of “speed” from “倍速” to “播放速度”.',
    beforeLabel: 'Without Basslint',
    beforeReason:
      'Reordering keys makes unchanged translations look like edits.',
    afterLabel: 'With Basslint',
    afterReason: 'With a consistent key order, Git shows only the edited line.',
    href: '/guide/json/',
    linkLabel: 'JSON guide',
  },
  addons: {
    label: 'Opt-in presets',
    title: 'Readability rules and Tailwind CSS',
    description:
      'Expand long single-line early returns with --fix, or turn on Tailwind CSS v3 / v4 class checks and sorting. Works in both the standalone CLI and Vite+.',
    tailwind: {
      file: 'Button.tsx',
      label: 'Tailwind CSS',
      beforeLabel: 'Before',
      afterLabel: 'After --fix',
      diagnostic:
        '× better-tailwindcss(no-unknown-classes): Unknown class "bg-primry". Duplicate class "px-4".',
      title: 'Tailwind CSS v3 / v4',
      description: 'Catch typos and duplicates, then sort classes with Oxfmt.',
      href: '/guide/tailwindcss/',
      linkLabel: 'Tailwind CSS guide',
    },
    readability: {
      file: 'highlight.ts',
      label: 'Guard clause braces',
      beforeLabel: 'Before',
      afterLabel: 'After --fix',
      diagnostic:
        '× bassist(guard-clause-braces): Single-line return is 66 columns (max 60).',
      title: 'Guard clause braces',
      description:
        'Keep short guards compact and expand wide ones into blocks.',
      href: '/rules/guard-clause-braces/',
      linkLabel: 'Readability rule',
    },
  },
  comparison: {
    title: 'How it compares',
    description:
      'Built on Oxc for JS/TS, with structure and content checks included out of the box.',
    columns: [
      'Capability',
      'ESLint + Prettier',
      'Biome',
      'Oxlint + Oxfmt',
      'Basslint',
    ],
    rows: [
      {
        capability: 'JS / TS speed',
        eslint: { label: 'JS runtime', level: 'partial' },
        biome: { label: 'Rust', level: 'native' },
        oxc: { label: 'Rust', level: 'native' },
        basslint: { label: 'Oxc (Rust)', level: 'native' },
      },
      {
        capability: 'Type-aware TS rules',
        eslint: { label: 'Mature', level: 'native' },
        biome: { label: 'Custom', level: 'partial' },
        oxc: { label: 'tsrs-lint', level: 'native' },
        basslint: { label: 'Auto-enabled', level: 'native' },
      },
      {
        capability: 'ESLint plugin reuse',
        eslint: { label: 'Native', level: 'native' },
        biome: { label: 'Own API', level: 'partial' },
        oxc: { label: 'Supported', level: 'native' },
        basslint: { label: 'Supported', level: 'native' },
      },
      {
        capability: 'Folder layering checks',
        eslint: { label: 'Custom', level: 'none' },
        biome: { label: 'Custom', level: 'none' },
        oxc: { label: 'Custom', level: 'none' },
        basslint: { label: 'Built-in', level: 'native' },
      },
      {
        capability: 'JSON / JSONC natural sort',
        eslint: { label: 'Plugin', level: 'partial' },
        biome: { label: 'Built-in', level: 'native' },
        oxc: { label: 'package.json', level: 'partial' },
        basslint: { label: 'Native Rust', level: 'native' },
      },
      {
        capability: 'Markdown CJK spacing',
        eslint: { label: 'Extra tool', level: 'none' },
        biome: { label: 'None', level: 'none' },
        oxc: { label: 'None', level: 'none' },
        basslint: { label: 'Native Rust', level: 'native' },
      },
      {
        capability: 'Long guard clause expansion',
        eslint: { label: 'Custom', level: 'none' },
        biome: { label: 'None', level: 'none' },
        oxc: { label: 'None', level: 'none' },
        basslint: { label: 'Opt-in preset (0.4+)', level: 'native' },
      },
      {
        capability: 'Tailwind CSS v3 / v4 checks & sort',
        eslint: { label: 'Separate plugins', level: 'partial' },
        biome: { label: 'Partial', level: 'partial' },
        oxc: { label: 'Sort only', level: 'partial' },
        basslint: { label: 'Opt-in preset (0.4+)', level: 'native' },
      },
    ],
  },
  cta: {
    title: 'Try it in your repo',
    description:
      'Install once and run basslint—no wiring up a pile of separate tools.',
    primaryHref: '/guide',
    primaryLabel: 'Get started',
    secondaryHref: '/rules',
    secondaryLabel: 'Browse rules',
    storyHref:
      'https://chengpeiquan.com/en/article/frontend-engineering-governance-with-ai',
    storyLabel: 'Why Basslint',
  },
}

const zhContent: HomeShowcaseContent = {
  installOptions,
  overview: {
    codeLabel: 'JS / TS 检查与格式化',
    guideHref: '/zh/guide/',
    structureLabel: '目录分层 · 文件归入目录',
    markdownLabel: '中文排版 · 补齐空格',
    jsonLabel: '多语言 JSON · 同一处改动的 diff',
  },
  copyLabel: '复制命令',
  copiedLabel: '已复制',
  structure: {
    label: '目录分层',
    title: '防止目录结构平铺失控',
    description:
      '当组件、Hook 和工具函数堆在同一目录下时直接报错，并指出该拆到哪个子目录，避免 AI 反复迭代后把目录写成平铺大杂烩。',
    root: 'src/player/',
    beforeLabel: '整理前',
    afterLabel: '整理后',
    beforeItems,
    afterItems,
    diagnostic,
    href: '/zh/rules/',
    linkLabel: '查看结构规则',
  },
  markdown: {
    label: '中文排版',
    title: '自动补齐中英文与数字空格',
    description:
      '内置 Rust 版 AutoCorrect，修正 Markdown 里的中西文混排空格，跳过行内代码与链接。',
    beforeLabel: '修复前',
    afterLabel: '修复后',
    segments: markdownSegments,
    countLabel: '补齐 {count} 处空格',
    spaceCount,
    href: '/zh/guide/markdown/',
    linkLabel: 'Markdown 指南',
  },
  json: {
    label: '多语言 JSON',
    title: '自然排序键名，减少无意义 diff',
    description:
      '按自然顺序递归排序 JSON 与 JSONC 键名，检测重复键，并让键名上方的注释跟随移动。',
    ...jsonExample,
    change: '同一处改动：「倍速」改为「播放速度」',
    beforeLabel: '未使用 Basslint',
    beforeReason: '键的顺序变了，没改的译文也被标成改动。',
    afterLabel: '使用 Basslint 后',
    afterReason: '顺序固定，只标出改动的那一行。',
    href: '/zh/guide/json/',
    linkLabel: 'JSON 指南',
  },
  addons: {
    label: '按需预设',
    title: '可读性规则与 Tailwind CSS',
    description:
      '按需自动展开过长的单行提前返回，或开启 Tailwind CSS v3 / v4 类名检查与排序。独立 CLI 和 Vite+ 都能直接用。',
    tailwind: {
      file: 'Button.tsx',
      label: 'Tailwind CSS',
      beforeLabel: '修复前',
      afterLabel: '修复后',
      diagnostic:
        '× better-tailwindcss(no-unknown-classes): Unknown class "bg-primry". Duplicate class "px-4".',
      title: 'Tailwind CSS v3 / v4',
      description: '揪出写错和重复的类名，并自动排好顺序。',
      href: '/zh/guide/tailwindcss/',
      linkLabel: 'Tailwind CSS 指南',
    },
    readability: {
      file: 'highlight.ts',
      label: '可读性规则',
      beforeLabel: '修复前',
      afterLabel: '修复后',
      diagnostic:
        '× bassist(guard-clause-braces): Single-line return is 66 columns (max 60).',
      title: '展开过长单行卫语句',
      description: '短卫语句保持一行，超过 60 列自动展开成块。',
      href: '/zh/rules/guard-clause-braces/',
      linkLabel: '查看规则',
    },
  },
  comparison: {
    title: '与常见工具对比',
    description: '在 Oxc 的 JS/TS 能力基础上，内置目录分层与内容文件检查。',
    columns: [
      '能力维度',
      'ESLint + Prettier',
      'Biome',
      'Oxlint + Oxfmt',
      'Basslint',
    ],
    rows: [
      {
        capability: 'JS / TS 检查与格式化',
        eslint: { label: 'JS 运行时', level: 'partial' },
        biome: { label: 'Rust', level: 'native' },
        oxc: { label: 'Rust', level: 'native' },
        basslint: { label: 'Oxc (Rust)', level: 'native' },
      },
      {
        capability: 'TypeScript 类型感知',
        eslint: { label: '成熟', level: 'native' },
        biome: { label: '自研推断', level: 'partial' },
        oxc: { label: 'tsrs-lint', level: 'native' },
        basslint: { label: '自动开启', level: 'native' },
      },
      {
        capability: '复用 ESLint 插件',
        eslint: { label: '原生支持', level: 'native' },
        biome: { label: '需适配', level: 'partial' },
        oxc: { label: '支持', level: 'native' },
        basslint: { label: '支持', level: 'native' },
      },
      {
        capability: '目录分层与大文件约束',
        eslint: { label: '需自写', level: 'none' },
        biome: { label: '需自写', level: 'none' },
        oxc: { label: '需自写', level: 'none' },
        basslint: { label: '内置预设', level: 'native' },
      },
      {
        capability: 'JSON / JSONC 自然排序',
        eslint: { label: '额外插件', level: 'partial' },
        biome: { label: '内置支持', level: 'native' },
        oxc: { label: 'package.json', level: 'partial' },
        basslint: { label: '原生 Rust', level: 'native' },
      },
      {
        capability: 'Markdown 中文排版',
        eslint: { label: '额外工具', level: 'none' },
        biome: { label: '无内置', level: 'none' },
        oxc: { label: '无内置', level: 'none' },
        basslint: { label: '原生 Rust', level: 'native' },
      },
      {
        capability: '过长单行卫语句展开',
        eslint: { label: '需自写', level: 'none' },
        biome: { label: '无内置', level: 'none' },
        oxc: { label: '无内置', level: 'none' },
        basslint: { label: '按需预设（0.4+）', level: 'native' },
      },
      {
        capability: 'Tailwind CSS v3 / v4 检查与排序',
        eslint: { label: '需多插件', level: 'partial' },
        biome: { label: '部分支持', level: 'partial' },
        oxc: { label: '仅排序', level: 'partial' },
        basslint: { label: '按需预设（0.4+）', level: 'native' },
      },
    ],
  },
  cta: {
    title: '装上试试',
    description: '装完直接跑 basslint，不用折腾一堆零散配置。',
    primaryHref: '/zh/guide',
    primaryLabel: '快速开始',
    secondaryHref: '/zh/rules',
    secondaryLabel: '查看规则',
    storyHref:
      'https://chengpeiquan.com/article/frontend-engineering-governance-with-ai',
    storyLabel: '设计理念',
  },
}

export const getHomeShowcaseContent = (locale: string): HomeShowcaseContent =>
  locale === 'zh' ? zhContent : enContent
