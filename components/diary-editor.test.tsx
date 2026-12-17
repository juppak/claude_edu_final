import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { DiaryEditor } from './diary-editor'

const saveDiary = vi.hoisted(() => vi.fn())
vi.mock('@/app/(diary)/actions', () => ({ saveDiary }))
afterEach(() => {
  cleanup()
  saveDiary.mockReset()
})

const box = () => screen.getByRole('textbox', { name: '오늘 일기' })

test('공백만 있으면 저장할 수 없고 한 줄이면 저장할 수 있다', () => {
  render(<DiaryEditor date="2026-12-17" saved={null} />)
  const save = screen.getByRole('button', { name: '저장하기' })

  fireEvent.change(box(), { target: { value: '  \n ' } })
  expect(save).toBeDisabled()
  fireEvent.change(box(), { target: { value: '라면 먹고 잤다' } })
  expect(save).toBeEnabled()
})

test('추천 질문을 바꿔도 쓰던 내용은 그대로다', () => {
  render(<DiaryEditor date="2026-12-17" saved={null} />)
  fireEvent.change(box(), { target: { value: '쓰던 내용' } })

  fireEvent.click(screen.getByRole('button', { name: '쓸 말이 없어요' }))
  const first = screen.getByRole('status').textContent
  expect(first).toBe('오늘 뭐 먹었어요?')
  fireEvent.click(screen.getByRole('button', { name: '다른 질문 보기' }))

  expect(screen.getByRole('status').textContent).not.toBe(first)
  expect(box()).toHaveValue('쓰던 내용')
})

test('저장에 실패하면 알리고 쓰던 내용을 남긴다', async () => {
  saveDiary.mockResolvedValue({ error: '저장하지 못했어요.' })
  render(<DiaryEditor date="2026-12-17" saved={null} />)
  fireEvent.change(box(), { target: { value: '라면' } })
  fireEvent.click(screen.getByRole('button', { name: '저장하기' }))

  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('저장하지 못했어요.'))
  expect(box()).toHaveValue('라면')
})

test('저장한 일기는 다시 열면 보이고 고칠 수 있다', () => {
  render(<DiaryEditor date="2026-12-17" saved="카레를 먹었다" />)
  expect(screen.getByText('카레를 먹었다')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '고치기' }))
  expect(box()).toHaveValue('카레를 먹었다')
})

test('지난날을 쓸 때는 그날에 대해 묻고 그 날짜로 저장한다', async () => {
  saveDiary.mockResolvedValue({})
  render(<DiaryEditor date="2026-12-15" saved={null} isPastDay />)
  fireEvent.click(screen.getByRole('button', { name: '쓸 말이 없어요' }))
  expect(screen.getByRole('status')).toHaveTextContent('그날 뭐 먹었어요?')

  fireEvent.change(screen.getByRole('textbox', { name: '12월 15일 화요일 일기' }), { target: { value: '라면' } })
  fireEvent.click(screen.getByRole('button', { name: '저장하기' }))
  await waitFor(() => expect(saveDiary).toHaveBeenCalledWith('라면', { date: '2026-12-15', isEditing: false }))
})

test('저장한 일기에 힘든 표현이 있으면 정도에 맞는 도움을 바로 보여준다', () => {
  render(<DiaryEditor date="2026-12-17" saved="너무 힘들다" />)
  expect(screen.getByText(/산책/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /109/ })).not.toBeInTheDocument()
  cleanup()

  render(<DiaryEditor date="2026-12-17" saved="사라지고 싶다" />)
  expect(screen.getByRole('link', { name: /109/ })).toHaveAttribute('href', 'tel:109')
  expect(screen.getByText(/정신건강의학과/)).toBeInTheDocument()
  expect(screen.queryByText(/산책/)).not.toBeInTheDocument()
})
