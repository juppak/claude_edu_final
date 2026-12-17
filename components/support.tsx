import { LinkButton } from '@/components/link-button'

/** For hard but not dangerous days: something light to do. It names no place. */
export function MildSupport() {
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-secondary px-4 py-3">
      <h2>가볍게 기분을 바꿔 볼까요?</h2>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        <li>집 앞 한 바퀴, 10분만 산책하기</li>
        <li>쉬는 날 가까운 곳으로 짧은 나들이 가기</li>
        <li>좋아하는 음악을 틀고 몸 쭉 펴기</li>
      </ul>
      <p className="text-sm text-muted-foreground">
        하나만 골라도 좋고, 오늘은 그냥 쉬어도 괜찮아요. 힘든 날이 오래 이어지면 병원이나 상담의 도움을
        받아도 좋아요.
      </p>
    </section>
  )
}

/** For thoughts of dying or self-harm: people to talk to, now and later. */
export function SevereSupport() {
  return (
    <section className="flex flex-col gap-3">
      <p>
        일기에 적어 둔 이야기가 마음에 걸려요. 혼자 견디지 않아도 괜찮아요. 아래 두 곳은 하루 24시간
        언제든 이야기를 들어 줘요.
      </p>
      <LinkButton href="tel:109">자살예방상담전화 109</LinkButton>
      <LinkButton href="tel:15770199" variant="outline">
        정신건강상담전화 1577-0199
      </LinkButton>
      <p>
        정신건강의학과에서 진료를 받는 것도 큰 도움이 돼요. 어디로 갈지 모르겠다면 1577-0199에 물어보세요.
      </p>
      <p>지금 바로 위험하다고 느끼면 119에 전화하거나 가까운 사람에게 곁에 있어 달라고 말해 주세요.</p>
    </section>
  )
}
