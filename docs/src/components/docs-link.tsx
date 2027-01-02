import type { DocsThemeLinkProps } from '@blackwork/docs/theme'
import Link from 'next/link'

const EXTERNAL_HREF_RE = /^https?:\/\//u

export const DocsLink = ({ children, href, ...props }: DocsThemeLinkProps) => {
  if (EXTERNAL_HREF_RE.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {children}
      </a>
    )
  }

  return (
    <Link href={href} scroll={false} {...props}>
      {children}
    </Link>
  )
}
