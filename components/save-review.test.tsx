import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { drawReviewCard } from '@/lib/week-review/card'

import { SaveReview } from './save-review'

vi.mock('@/lib/week-review/card', () => ({ drawReviewCard: vi.fn() }))

afterEach(cleanup)

const review = { picture: '/weeks/first/picture', period: '12월 15일–17일', title: '제목', summary: '요약' }

test('누르면 그림과 요약을 담은 이미지를 파일로 내려받는다', async () => {
  vi.mocked(drawReviewCard).mockResolvedValue(new Blob())
  URL.createObjectURL = vi.fn(() => 'blob:card')
  URL.revokeObjectURL = vi.fn()
  const downloads: string[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push(this.download)
  })
  render(<SaveReview {...review} fileName="하루-세-줄-2026-12-15.jpg" />)

  fireEvent.click(screen.getByRole('button', { name: '이미지로 저장하기' }))

  await vi.waitFor(() => expect(downloads).toEqual(['하루-세-줄-2026-12-15.jpg']))
  expect(drawReviewCard).toHaveBeenCalledWith(review)
})

test('저장하지 못하면 알리고 다시 누를 수 있다', async () => {
  vi.mocked(drawReviewCard).mockRejectedValue(new Error('offline'))
  render(<SaveReview {...review} fileName="a.jpg" />)

  fireEvent.click(screen.getByRole('button', { name: '이미지로 저장하기' }))

  expect((await screen.findByRole('alert')).textContent).toContain('저장하지 못했어요')
  expect(screen.getByRole('button', { name: '이미지로 저장하기' }).hasAttribute('disabled')).toBe(false)
})
