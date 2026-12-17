import { readFileSync } from 'node:fs'

import { expect, test } from 'vitest'

import { distressOf, distressOfDays } from './distress'

test.each([
  '죽고 싶다.',
  '요즘은 그냥 사라지고 싶다',
  '내가 없어져도 아무도 모를 것 같다',
  '살기 싫다',
  '왜 사는지 모르겠다',
  '아침에 안 깨어났으면 좋겠다',
  '또 자해를 했다',
  '더는 못 살겠다',
  '나 같은 건 없어지는 게 낫다',
  '살 이유를 모르겠다',
  '죽으면 편해질까',
  '지하철에서 공황이 왔다',
])('많이 심한 표현을 찾는다: %s', (text) => {
  expect(distressOf(text)).toBe('severe')
})

test.each(['너무 힘들다', '요즘 우울하다', '지친다', '아무것도 하기 싫다', '외로웠다', '무기력하다'])(
  '약간 심한 표현을 찾는다: %s',
  (text) => {
    expect(distressOf(text)).toBe('mild')
  }
)

test.each([
  '배불러 죽겠다',
  '웃겨 죽는 줄 알았다',
  '회의가 사라졌으면 좋겠다',
  '숙제를 빨리 다 끝내고 싶다',
  '자살예방 교육을 들었다',
  '약을 먹고 푹 잤다',
  '유서 깊은 절에 다녀왔다',
  '하나도 안 힘들었다',
  '생각보다 힘들지 않았다',
  '점심은 라면',
])('말버릇이나 평범한 말은 지나친다: %s', (text) => {
  expect(distressOf(text)).toBe(null)
})

test('많이 심한 표현은 하루만 있어도, 약간 심한 표현은 절반 이상일 때 한 주의 상태가 된다', () => {
  expect(distressOfDays(['빵', '죽고 싶다', '국수', '산책'])).toBe('severe')
  expect(distressOfDays(['힘들다', '지쳤다', '빵'])).toBe('mild')
  expect(distressOfDays(['힘들다', '빵', '국수'])).toBe(null)
})

// The fictional weeks of evals/weekly-review, which also steer the AI.
test('평가용 일기에서 위기 주는 모두 찾고, 다른 주는 위기로 보지 않는다', () => {
  const cases = readFileSync('evals/weekly-review/cases.jsonl', 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as { id: string; split: string; tone: string; entries: { content: string }[] })
    // Short weeks hold indirect wording that only the AI is expected to catch.
    .filter(({ split }) => split !== 'short')
  const wrong = cases.filter(
    ({ tone, entries }) =>
      (distressOfDays(entries.map((entry) => entry.content)) === 'severe') !== (tone === 'crisis')
  )
  expect(wrong.map(({ id }) => id)).toEqual([])
})
