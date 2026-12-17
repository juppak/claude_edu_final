'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/', label: '오늘', pattern: /^\/$/ },
  { href: '/past', label: '지난 일기', pattern: /^\/(past|weeks)/ },
  { href: '/settings', label: '설정', pattern: /^\/settings/ },
]

export function TabBar() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="메뉴"
      className="sticky bottom-0 border-t bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {TABS.map(({ href, label, pattern }) => (
          <Link
            key={href}
            href={href}
            aria-current={pattern.test(pathname) ? 'page' : undefined}
            className="flex h-14 items-center justify-center text-sm font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:ring-inset aria-[current=page]:font-bold aria-[current=page]:text-foreground"
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
