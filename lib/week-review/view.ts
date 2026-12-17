import type { WeekTone } from './ai'

export const MIN_REVIEW_DAYS = 3

/** Decides what a finished week shows. */
export function reviewView({
  dayCount,
  consented,
  review,
}: {
  dayCount: number
  consented: boolean
  review: { tone: WeekTone | null; has_picture: boolean; failure: 'quota' | 'failed' | null } | null
}) {
  if (dayCount < MIN_REVIEW_DAYS) return 'meme'
  if (review?.tone === 'crisis') return 'crisis'
  if (review?.has_picture) return 'result'
  if (review?.tone && (review.failure || !consented)) return 'text-only'
  if (!consented) return 'consent'
  return review?.failure ? 'failed' : 'make'
}
