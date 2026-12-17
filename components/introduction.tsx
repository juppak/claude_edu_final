import Image from 'next/image'

const screens = [
  { title: '자기 전에 짧게 쓰기', alt: '오늘 일기를 쓰는 화면' },
  { title: '첫날 3일을 채우면', alt: '3일을 채워 첫 돌아보기가 준비된 화면' },
  { title: '요약과 그림으로 돌아보기', alt: '한 주의 고양이 그림과 요약이 나온 화면' },
  { title: '조금 쓴 주에는 응원', alt: '화분에 물을 주는 고양이가 응원하는 화면' },
]

export function Introduction() {
  return (
    <section data-slot="introduction" aria-label="앱 소개" className="flex min-w-0 flex-col gap-2">
      <ol
        tabIndex={0}
        aria-label="앱 화면 4장"
        className="-mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0"
      >
        {screens.map(({ title, alt }, i) => (
          <li key={title} className="flex w-56 shrink-0 snap-start flex-col gap-2 lg:w-auto">
            <p className="text-sm font-medium">
              {i + 1}. {title}
            </p>
            <Image
              src={`/introduction/${i + 1}.png`}
              alt={alt}
              width={390}
              height={770}
              sizes="224px"
              loading="eager"
              className="h-auto w-full rounded-2xl border"
            />
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">화면 속 일기는 예시예요.</p>
    </section>
  )
}
