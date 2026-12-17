'use client'

import { useRouter } from 'next/navigation'

import { createClient } from '@/lib/client'
import { Button } from '@/components/ui/button'

export function LogoutButton() {
  const router = useRouter()

  const logout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    // The shared header is rendered on the server, so refresh it explicitly.
    router.refresh()
  }

  return (
    <Button variant="outline" size="sm" onClick={logout}>
      Sign out
    </Button>
  )
}
