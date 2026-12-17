import type { Metadata } from 'next'

import { SignUpForm } from '@/components/sign-up-form'

export const metadata: Metadata = { title: '가입' }

export default function Page() {
  return <SignUpForm />
}
