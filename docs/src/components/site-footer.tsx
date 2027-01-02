import type { DocsThemeFooterSlotProps } from '@blackwork/docs/theme'

export const SiteFooter = ({
  variant = 'docs',
}: Partial<DocsThemeFooterSlotProps> & {
  variant?: 'docs' | 'home'
}) => (
  <footer
    data-docs-region="footer"
    className={
      variant === 'home'
        ? 'w-full border-t border-border/60 pt-10 text-center'
        : 'w-full border-t border-border/60 bg-background px-6 py-8 text-center'
    }
  >
    <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 text-sm leading-6 text-muted-foreground">
      <p>Released under the MIT License.</p>
      <p>
        Copyright © 2022-PRESENT{' '}
        <a
          href="https://chengpeiquan.com"
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-foreground"
        >
          chengpeiquan
        </a>
      </p>
    </div>
  </footer>
)
