import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { SignUpForm } from './sign-up-form'

const signUp = vi.hoisted(() => vi.fn())
const push = vi.hoisted(() => vi.fn())
vi.mock('@/lib/client', () => ({ createClient: () => ({ auth: { signUp } }) }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }))
afterEach(() => {
  cleanup()
  signUp.mockReset()
})

async function submit() {
  signUp.mockResolvedValue({ data: { session: {} }, error: null })
  fireEvent.change(screen.getByLabelText('이메일'), { target: { value: 'haru@example.com' } })
  fireEvent.change(screen.getByLabelText('비밀번호'), { target: { value: 'test-pass' } })
  fireEvent.change(screen.getByLabelText('비밀번호 확인'), { target: { value: 'test-pass' } })
  fireEvent.click(screen.getByRole('button', { name: '가입하고 시작하기' }))
  await waitFor(() => expect(signUp).toHaveBeenCalled())
  return signUp.mock.calls[0][0].options.data.ai_consent
}

test('AI 동의는 꺼진 채로 시작하고, 켜지 않아도 가입해 오늘 일기로 간다', async () => {
  render(<SignUpForm />)
  expect(screen.getByRole('checkbox')).not.toBeChecked()
  expect(screen.getByText(/Cloudflare/)).toBeInTheDocument()

  expect(await submit()).toBe(false)
  await waitFor(() => expect(push).toHaveBeenCalledWith('/'))
})

test('AI 동의를 켜면 동의한 상태로 가입한다', async () => {
  render(<SignUpForm />)
  fireEvent.click(screen.getByRole('checkbox'))

  expect(await submit()).toBe(true)
})
