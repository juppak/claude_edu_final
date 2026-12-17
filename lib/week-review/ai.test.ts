// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { AiError, drawWeekImage, readWeekTone, writeWeekReview } from './ai'

const entries = [
  { date: '2026-12-07', content: '점심은 김치찌개.' },
  { date: '2026-12-09', content: '강의 두 개를 들었다.' },
  { date: '2026-12-13', content: '엄마랑 통화했다.' },
]
const answer = {
  tone: 'ordinary',
  title: '강의를 들은 한 주',
  summary: '강의를 이어 간 한 주였어요.',
  moments: [
    { date: '2026-12-09', text: '강의 두 개를 들었어요' },
    { date: '2026-12-10', text: '일기에 없는 날이에요' },
  ],
  scene: 'An orange cat studies at a desk.',
}
const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const chat = (value: unknown) =>
  respond({ result: { choices: [{ message: { content: JSON.stringify(value) } }] }, success: true })
const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'account')
  vi.stubEnv('CLOUDFLARE_API_TOKEN', 'token')
})
afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('AI에는 그 주의 일기와 날짜만 보낸다', async () => {
  fetchMock.mockResolvedValue(chat(answer))
  const rows = entries.map((e) => ({ ...e, user_id: 'user-1', email: 'haru@example.com' }))

  await writeWeekReview(rows)

  const body = String(fetchMock.mock.calls[0][1]?.body)
  expect(body).toContain('2026-12-07')
  expect(body).toContain('점심은 김치찌개.')
  expect(body).not.toContain('user-1')
  expect(body).not.toContain('haru@example.com')
})

test('일기가 없는 날의 순간은 결과에서 뺀다', async () => {
  fetchMock.mockResolvedValue(chat(answer))

  const review = await writeWeekReview(entries)

  expect(review.moments).toEqual([{ date: '2026-12-09', text: '강의 두 개를 들었어요' }])
})

test('무료 한도 초과를 다른 실패와 구분한다', async () => {
  fetchMock.mockResolvedValue(respond({ success: false, errors: [{ code: 3036 }] }, 429))
  await expect(writeWeekReview(entries)).rejects.toMatchObject({ reason: 'quota' })

  fetchMock.mockResolvedValue(respond({ success: false, errors: [{ code: 3040 }] }, 429))
  await expect(drawWeekImage('a cat')).rejects.toMatchObject({ reason: 'failed' })
})

test('약속한 형식이 아닌 답은 실패로 다룬다', async () => {
  fetchMock.mockResolvedValue(chat({ tone: 'ordinary', title: '' }))
  await expect(writeWeekReview(entries)).rejects.toBeInstanceOf(AiError)
})

test('짧은 주에는 힘든 정도만 묻고, 모르는 답은 실패로 다룬다', async () => {
  fetchMock.mockResolvedValue(chat({ tone: 'tired' }))
  await expect(readWeekTone(entries.slice(0, 1))).resolves.toBe('tired')

  fetchMock.mockResolvedValue(chat({ tone: 'unknown' }))
  await expect(readWeekTone(entries.slice(0, 1))).rejects.toBeInstanceOf(AiError)
})
