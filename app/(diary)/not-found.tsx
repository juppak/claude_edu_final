import { LinkButton } from '@/components/link-button'
export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <h1>아직 돌아볼 수 없는 주예요</h1>
      <p>일기를 남긴 한 주가 끝나면 월요일부터 볼 수 있어요.</p>
      <LinkButton href="/past" variant="outline">
        지난 일기 보기
      </LinkButton>
    </div>
  )
}
