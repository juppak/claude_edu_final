import type { Metadata } from 'next'

import { Introduction } from '@/components/introduction'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = { title: '로그인' }

export default function Page() {
  return (
    <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[20rem_1fr] lg:items-start">
      <LoginForm />
      <Introduction />
    </div>
  )
}
