import { expect, test } from 'vitest'

import { wrapText } from './card'

const tenWide = (text: string) => text.length <= 10

test('띄어쓰기에서 줄을 바꾼다', () => {
  expect(wrapText('공원을 달리고 글을 쓰며 보냈어요.', tenWide)).toEqual(['공원을 달리고 글을', '쓰며 보냈어요.'])
})

test('한 줄보다 긴 낱말은 글자에서 나누어 잘리지 않게 한다', () => {
  expect(wrapText('오늘 가나다라마바사아자차카타', tenWide)).toEqual(['오늘', '가나다라마바사아자차', '카타'])
})
