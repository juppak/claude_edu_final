import Link from 'next/link'

import { LogoutButton } from '@/components/logout-button'
import { buttonVariants } from '@/components/ui/button'
import { createClient } from '@/lib/server'

export async function SiteHeader() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const isSignedIn = Boolean(data?.claims)

  return (
    <header className="flex h-14 items-center justify-between border-b px-6">
      <Link href="/" className="font-heading font-semibold">
        claude_edu_final
      </Link>
      <nav className="flex items-center gap-2">
        {isSignedIn ? (
          <>
            <Link href="/settings" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              Settings
            </Link>
            <LogoutButton />
          </>
        ) : (
          <Link href="/auth/login" className={buttonVariants({ size: 'sm' })}>
            Sign in
          </Link>
        )}
      </nav>
    </header>
  )
}
