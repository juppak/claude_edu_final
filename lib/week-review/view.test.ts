import { expect, test } from 'vitest'

import { reviewView } from './view'

const empty = null
const text = { tone: 'ordinary', has_picture: false, failure: null } as const

test('1–2일 쓴 주는 평범하면 밈을 보여준다', () => {
  expect(reviewView({ dayCount: 2, consented: true, review: text })).toBe('meme')
  expect(reviewView({ dayCount: 1, consented: false, review: empty })).toBe('meme')
})

test('동의했으면 1–2일 쓴 주도 AI가 힘든 정도를 먼저 판단한다', () => {
  expect(reviewView({ dayCount: 2, consented: true, review: empty })).toBe('make')
  expect(reviewView({ dayCount: 2, consented: true, review: { ...text, tone: 'tired' } })).toBe('comfort')
  expect(reviewView({ dayCount: 1, consented: true, review: { ...text, tone: 'crisis' } })).toBe('crisis')
})

test('AI가 판단하지 못한 1–2일 쓴 주는 앱이 찾은 표현으로 보여준다', () => {
  const failed = { tone: null, has_picture: false, failure: 'failed' } as const
  expect(reviewView({ dayCount: 2, consented: true, review: failed })).toBe('meme')
  expect(reviewView({ dayCount: 2, consented: true, review: failed, distress: 'mild' })).toBe('comfort')
})

test('3일 이상 쓴 주는 동의했을 때만 만들기 시작한다', () => {
  expect(reviewView({ dayCount: 3, consented: true, review: empty })).toBe('make')
  expect(reviewView({ dayCount: 7, consented: false, review: empty })).toBe('consent')
})

test('완성된 결과는 동의를 꺼도 계속 볼 수 있다', () => {
  expect(reviewView({ dayCount: 3, consented: false, review: { ...text, has_picture: true } })).toBe('result')
})

test('위기 표현이 있는 주는 그림 없이 도움 안내를 보여준다', () => {
  expect(reviewView({ dayCount: 3, consented: true, review: { ...text, tone: 'crisis' } })).toBe('crisis')
})

test('그림만 실패하면 요약을 남기고, 요약까지 실패하면 다시 시도하게 한다', () => {
  expect(reviewView({ dayCount: 3, consented: true, review: { ...text, failure: 'failed' } })).toBe('text-only')
  expect(
    reviewView({ dayCount: 3, consented: true, review: { tone: null, has_picture: false, failure: 'quota' } })
  ).toBe('failed')
})

test('만드는 도중에 다시 열면 이어서 만든다', () => {
  expect(reviewView({ dayCount: 3, consented: true, review: text })).toBe('make')
  expect(
    reviewView({ dayCount: 3, consented: true, review: { tone: null, has_picture: false, failure: null } })
  ).toBe('make')
})

test('AI가 읽지 않는 주에도 일기의 힘든 정도에 맞는 도움을 보여준다', () => {
  expect(reviewView({ dayCount: 1, consented: false, review: empty, distress: 'severe' })).toBe('crisis')
  expect(reviewView({ dayCount: 5, consented: false, review: empty, distress: 'severe' })).toBe('crisis')
  expect(reviewView({ dayCount: 2, consented: false, review: empty, distress: 'mild' })).toBe('comfort')
  expect(reviewView({ dayCount: 4, consented: false, review: empty, distress: 'mild' })).toBe('consent')
})
