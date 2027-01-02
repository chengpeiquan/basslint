import { defineDocsConfig } from '@blackwork/docs'
import { DocsLink } from './src/components/docs-link'
import { HomeShowcase } from './src/components/home-showcase'
import { SiteFooter } from './src/components/site-footer'

export const docsConfig = defineDocsConfig({
  site: {
    title: 'Basslint',
    url: 'https://lint.chengpeiquan.com',
    description:
      'Frontend engineering governance for AI collaboration. Runs JS/TS linting and formatting, folder layering, i18n JSON sorting, and CJK Markdown spacing in one Rust-powered command.',
  },
  home: {
    badge: false,
    eyebrow: {
      en: 'Oxc + Rust',
      zh: 'Oxc + Rust',
    },
    title: {
      en: 'Frontend governance for AI coding',
      zh: 'AI 协作下的前端工程治理',
    },
    description: {
      en: 'Stop working overtime on messy AI repos—automated checks keep your codebase from rotting.',
      zh: '别再为 AI 乱写的项目加班，用工程检查让项目不易变屎山。',
    },
    primaryAction: {
      href: '/guide',
      label: { en: 'Get started', zh: '快速开始' },
    },
    secondaryAction: {
      href: '/rules',
      label: { en: 'Rules', zh: '查看规则' },
    },
    highlights: false,
  },
  theme: {
    labels: {
      changeLanguage: { en: 'Change language', zh: '切换语言' },
      documentationPages: { en: 'Documentation pages', zh: '文档页面' },
      documentPager: { en: 'Page navigation', zh: '文档翻页' },
      next: { en: 'Next', zh: '下一页' },
      previous: { en: 'Previous', zh: '上一页' },
      openSectionNavigation: { en: 'Open sections', zh: '打开章节目录' },
      openSiteNavigation: { en: 'Open navigation', zh: '打开网站导航' },
      primaryNavigation: { en: 'Main navigation', zh: '主导航' },
      scrollToTop: { en: 'Scroll to top', zh: '返回顶部' },
      sections: { en: 'Sections', zh: '章节目录' },
      toggleTheme: { en: 'Toggle theme', zh: '切换主题' },
    },
    toc: {
      title: { en: 'On this page', zh: '本页内容' },
      openLabel: { en: 'Open outline', zh: '打开大纲' },
      expandLabel: { en: 'Expand', zh: '展开' },
      collapseLabel: { en: 'Collapse', zh: '收起' },
    },
    nav: [
      { href: '/guide', label: { en: 'Guide', zh: '指南' } },
      { href: '/rules', label: { en: 'Rules', zh: '规则' } },
      { href: '/guide/vite-plus', label: { en: 'Vite+', zh: 'Vite+' } },
      {
        href: 'https://chengpeiquan.com/article/frontend-engineering-governance-with-ai',
        label: { en: 'Why Basslint', zh: '设计理念' },
      },
      {
        href: 'https://github.com/chengpeiquan/basslint/releases',
        label: { en: 'Releases', zh: '更新日志' },
      },
    ],
    socialLinks: [
      { type: 'github', link: 'https://github.com/chengpeiquan/basslint' },
    ],
  },
  slots: {
    link: DocsLink,
    homePreview: HomeShowcase,
    footer: SiteFooter,
  },
})
