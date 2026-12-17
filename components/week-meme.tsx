import Image from 'next/image'

import { weekEnd } from '@/lib/diary-date'

// One line pair per picture in public/memes, in file order. The top third of
// each picture is empty for this text.
const MEMES = [
  ['이번 주 {n}일 출석.', '침대도 인정했습니다.'],
  ['쓰려고 했습니다.', '눈꺼풀이 먼저 퇴근했을 뿐.'],
  ['한 줄도 썼으면', '작가입니다.'],
  ['오늘의 운동:', '소파와 하나 되기'],
  ['영웅도 일기는', '가끔 밀립니다.'],
  ['쓸 말이 없다면 먹은 것부터.', '라면도 역사입니다.'],
  ['작가님,', '다음 화는 언제 나오나요?'],
  ['내일의 내가 쓰겠지.', '내일의 나: 네? 저요?'],
  ['조금씩 자라는 중입니다.', '재촉 금지.'],
  ['일기장은 오늘도', '자리를 비워 뒀어요.'],
]
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** Each week keeps its own meme, and consecutive weeks get different ones. */
export function WeekMeme({ start, dayCount }: { start: string; dayCount: number }) {
  const index = Math.floor(Date.parse(weekEnd(start)) / WEEK_MS) % MEMES.length
  const [first, second] = MEMES[index]

  return (
    <figure className="relative">
      <Image
        src={`/memes/${String(index + 1).padStart(2, '0')}.jpg`}
        alt=""
        width={768}
        height={768}
        priority
        className="w-full rounded-3xl"
      />
      {/* The picture is light in both themes, so its text stays dark. */}
      <figcaption className="absolute inset-x-5 top-6 text-center text-xl font-bold text-[#3b2b1c]">
        {first.replace('{n}', String(dayCount))}
        <br />
        {second}
      </figcaption>
    </figure>
  )
}
