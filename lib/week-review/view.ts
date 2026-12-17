import type { Distress } from '@/lib/distress'

import type { WeekTone } from './ai'

export const MIN_REVIEW_DAYS = 3

/** Decides what a finished week shows. */
export function reviewView({
  dayCount,
  consented,
  review,
  distress = null,
}: {
  dayCount: number
  consented: boolean
  review: { tone: WeekTone | null; has_picture: boolean; failure: 'quota' | 'failed' | null } | null
  /** What the words of the diaries show, with or without the AI. */
  distress?: Distress
}) {
  if (distress === 'severe' || review?.tone === 'crisis') return 'crisis'
  if (dayCount < MIN_REVIEW_DAYS) {
    // The AI only judges how hard a short week was. If it cannot, the words decide.
    if (consented && !review?.tone && !review?.failure) return 'make'
    return distress === 'mild' || review?.tone === 'tired' ? 'comfort' : 'meme'
  }
  if (review?.has_picture) return 'result'
  if (review?.tone && (review.failure || !consented)) return 'text-only'
  if (!consented) return 'consent'
  return review?.failure ? 'failed' : 'make'
}
