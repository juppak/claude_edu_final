import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { MakeReview } from './make-review'

// The real router keeps one identity across renders.
const router = vi.hoisted(() => ({ refresh: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => router }))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('하루 횟수를 다 쓰면 언제 다시 만들 수 있는지 알리고 더 요청하지 않는다', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ status: 'limited' }))
  vi.stubGlobal('fetch', fetch)
  render(
    <MakeReview start="2026-12-07" isAutomatic buttonLabel="다시 시도하기">
      <p>실패</p>
    </MakeReview>
  )

  expect(await screen.findByText(/오전 9시 이후/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '다시 시도하기' })).not.toBeInTheDocument()
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('다시 만들기 버튼이 없는 주는 횟수를 다 써도 준비된 화면을 보여준다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ status: 'limited' })))
  render(
    <MakeReview start="2026-12-07" isAutomatic>
      <p>밈</p>
    </MakeReview>
  )

  expect(await screen.findByText('밈')).toBeInTheDocument()
  expect(screen.queryByText(/오전 9시 이후/)).not.toBeInTheDocument()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
