'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { startTransition, useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'

const BUSY_RETRY_MS = 3000

/**
 * Asks the server to make a week's review and waits for it. Its children explain
 * what is missing, next to the button that tries again. Without a button, they are
 * what the week shows when the AI cannot help.
 */
export function MakeReview({
  start,
  isAutomatic = false,
  buttonLabel,
  children,
}: {
  start: string
  isAutomatic?: boolean
  buttonLabel?: string
  children: React.ReactNode
}) {
  const [isMaking, setIsMaking] = useState(isAutomatic)
  const [isLimited, setIsLimited] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (!isMaking) return
    let isActive = true
    let timer: ReturnType<typeof setTimeout>

    const make = async () => {
      try {
        const response = await fetch(`/weeks/${start}/review`, { method: 'POST' })
        const { status } = await response.json()
        if (!isActive) return
        // Another tab, or the visit before a reload, is still making it.
        if (status === 'busy') {
          timer = setTimeout(make, BUSY_RETRY_MS)
          return
        }
        if (status === 'limited') {
          setIsLimited(true)
          setIsMaking(false)
          return
        }
        startTransition(() => {
          router.refresh()
          setIsMaking(false)
        })
      } catch {
        if (isActive) setIsMaking(false)
      }
    }
    make()

    return () => {
      isActive = false
      clearTimeout(timer)
    }
  }, [isMaking, start, router])

  if (isLimited && buttonLabel) {
    return (
      <div className="flex flex-col gap-3">
        <h2 role="status">오늘 만들 수 있는 횟수를 다 썼어요</h2>
        <p>하루에 다섯 번까지 만들 수 있어요. 오전 9시 이후에 다시 열어 주세요. 일기는 그대로 있어요.</p>
      </div>
    )
  }

  if (isMaking) {
    return (
      <div className="flex flex-col gap-3">
        <Image
          src="/cat.jpg"
          alt=""
          width={1024}
          height={1024}
          priority
          className="w-full animate-pulse rounded-3xl motion-reduce:animate-none"
        />
        <h2 role="status">일기를 다시 읽고 있어요</h2>
        <p className="text-sm text-muted-foreground">
          다 만들면 저장해 둘게요. 다음부터는 바로 볼 수 있어요.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {children}
      {buttonLabel && (
        <Button size="touch" onClick={() => setIsMaking(true)}>
          {buttonLabel}
        </Button>
      )}
    </div>
  )
}
