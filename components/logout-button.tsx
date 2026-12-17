'use client'

import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/client'

export function LogoutButton() {
  const router = useRouter()

  const logout = async () => {
    await createClient().auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <Button variant="outline" size="touch" className="self-start" onClick={logout}>
      로그아웃
    </Button>
  )
}
