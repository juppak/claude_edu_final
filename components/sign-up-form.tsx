'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authErrorMessage } from '@/lib/auth-error'
import { createClient } from '@/lib/client'
import { safeNextPath } from '@/lib/safe-next-path'

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [aiConsent, setAiConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password !== repeatPassword) {
      setError('비밀번호가 서로 달라요.')
      return
    }

    setIsLoading(true)
    try {
      const { data, error } = await createClient().auth.signUp({
        email,
        password,
        options: { data: { ai_consent: aiConsent } },
      })
      if (error) throw error
      // Email confirmation is off, so sign-up already returns a session.
      if (!data.session) {
        throw new Error('Sign-up did not start a session. Check that email confirmation is disabled.')
      }
      const next = new URLSearchParams(window.location.search).get('next')
      router.push(safeNextPath(next, '/'))
      router.refresh()
    } catch (error: unknown) {
      setError(authErrorMessage(error))
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSignUp}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">이메일</FieldLabel>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">비밀번호</FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="repeat-password">비밀번호 확인</FieldLabel>
              <Input
                id="repeat-password"
                type="password"
                autoComplete="new-password"
                required
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
              />
            </Field>
            <Field orientation="horizontal">
              <Checkbox
                id="ai-consent"
                checked={aiConsent}
                onCheckedChange={(checked) => setAiConsent(checked)}
              />
              <FieldContent>
                <FieldLabel htmlFor="ai-consent">[선택] 주간 요약과 그림 받기</FieldLabel>
                <FieldDescription>
                  매주 일기 내용을 AI 서비스(Cloudflare)로 보내 만들고, 힘든 주에는 알맞은 도움을 고르는 데도
                  써요. 보낸 내용은 AI 학습에 쓰이지 않아요. 동의하지 않아도 일기를 쓸 수 있고, 설정에서 바꿀 수 있어요.
                </FieldDescription>
              </FieldContent>
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <Button type="submit" size="touch" disabled={isLoading}>
              {isLoading ? '가입하는 중…' : '가입하고 시작하기'}
            </Button>
            <p className="text-center text-sm">
              이미 계정이 있나요?{' '}
              <Link href="/auth/login" className="underline underline-offset-4">
                로그인
              </Link>
            </p>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
