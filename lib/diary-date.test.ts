import { describe, expect, test } from 'vitest'

import { diaryDate, isWeekClosed, weekEnd, weekStart, starterDays } from './diary-date'

// 2026-12-13 is a Sunday; 2026-12-14 is a Monday.
describe('일기 날짜', () => {
  test('한국 시간 새벽 4시 전에 쓴 일기는 전날 일기다', () => {
    expect(diaryDate(new Date('2026-12-17T03:59:59+09:00'))).toBe('2026-12-16')
    expect(diaryDate(new Date('2026-12-17T04:00:00+09:00'))).toBe('2026-12-17')
    expect(diaryDate(new Date('2027-01-01T01:00:00+09:00'))).toBe('2026-12-31')
  })
})

describe('1주일', () => {
  test('월요일에 시작해 일요일에 끝난다', () => {
    expect(weekStart('2026-12-13')).toBe('2026-12-07')
    expect(weekStart('2026-12-14')).toBe('2026-12-14')
    expect(weekEnd('2026-12-07')).toBe('2026-12-13')
    expect(weekStart('2027-01-01')).toBe('2026-12-28')
  })

  test('끝난 뒤 월요일 새벽 4시부터 돌아볼 수 있다', () => {
    expect(isWeekClosed('2026-12-07', new Date('2026-12-14T03:59:59+09:00'))).toBe(false)
    expect(isWeekClosed('2026-12-07', new Date('2026-12-14T04:00:00+09:00'))).toBe(true)
  })
})

test('가입한 날과 그 전 이틀이 첫 돌아보기의 3일이다', () => {
  expect(starterDays('2026-12-01')).toEqual(['2026-11-29', '2026-11-30', '2026-12-01'])
})
