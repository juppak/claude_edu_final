import type { SupabaseClient } from '@supabase/supabase-js'

import { isWeekClosed, isWeekStart, weekEnd } from '@/lib/diary-date'

import { AiError, drawWeekImage, writeWeekReview } from './ai'
import { MIN_REVIEW_DAYS } from './view'

export const PICTURE_BUCKET = 'week-pictures'
export const picturePath = (userId: string, start: string) => `${userId}/${start}.jpg`

// Longer than both AI timeouts together, so only an abandoned claim expires.
const CLAIM_MS = 4 * 60 * 1000
const UNIQUE_VIOLATION = '23505'
const COLUMNS = 'tone, scene, has_picture'

/**
 * Makes whatever the week's review still lacks. One request at a time holds the
 * claim on a week, and it saves only while it still holds that claim.
 */
export async function makeWeekReview(
  supabase: SupabaseClient,
  userId: string,
  start: string,
  now: Date
): Promise<'done' | 'busy' | 'unavailable'> {
  if (!isWeekStart(start) || !isWeekClosed(start, now)) return 'unavailable'

  const hasConsent = async () =>
    (await supabase.from('profiles').select('ai_consent_at').eq('id', userId).single().throwOnError())
      .data.ai_consent_at !== null

  const [consented, { data: entries }] = await Promise.all([
    hasConsent(),
    supabase
      .from('diaries')
      .select('date:entry_date, content')
      .gte('entry_date', start)
      .lte('entry_date', weekEnd(start))
      .order('entry_date')
      .throwOnError(),
  ])
  if (!consented || entries.length < MIN_REVIEW_DAYS) return 'unavailable'

  const reviews = () => supabase.from('week_reviews')
  const claim = now.toISOString()
  const save = async (values: Record<string, unknown>) =>
    (
      await reviews()
        .update(values)
        .eq('week_start', start)
        .eq('claimed_at', claim)
        .select(COLUMNS)
        .maybeSingle()
        .throwOnError()
    ).data

  let review
  const { error } = await reviews().insert({ week_start: start, claimed_at: claim })
  if (!error) {
    review = await save({ failure: null })
  } else if (error.code === UNIQUE_VIOLATION) {
    const expired = new Date(now.getTime() - CLAIM_MS).toISOString()
    ;({ data: review } = await reviews()
      .update({ claimed_at: claim, failure: null })
      .eq('week_start', start)
      .eq('has_picture', false)
      .or(`claimed_at.is.null,claimed_at.lt.${expired}`)
      .select(COLUMNS)
      .maybeSingle()
      .throwOnError())
  } else {
    throw error
  }
  if (!review) {
    const { data } = await reviews().select('has_picture').eq('week_start', start).single().throwOnError()
    return data.has_picture ? 'done' : 'busy'
  }

  try {
    if (!review.tone) {
      const { tone, title, summary, moments, scene } = await writeWeekReview(entries)
      // A crisis week shows fixed guidance, so its generated text is not stored.
      review = await save(tone === 'crisis' ? { tone } : { tone, title, summary, moments, scene })
      if (!review) return 'busy'
    }
    // The user may have withdrawn consent while the text was being written.
    const hasPicture = review.tone !== 'crisis' && (await hasConsent())
    if (hasPicture) {
      const picture = await drawWeekImage(review.scene)
      const { error } = await supabase.storage
        .from(PICTURE_BUCKET)
        .upload(picturePath(userId, start), picture, { contentType: 'image/jpeg', upsert: true })
      if (error) throw error
    }
    await save({ has_picture: hasPicture, claimed_at: null })
  } catch (error) {
    // These messages name the model and the status, never diary text.
    console.error('Week review failed:', error instanceof Error ? error.message : error)
    await save({ failure: error instanceof AiError ? error.reason : 'failed', claimed_at: null })
  }
  return 'done'
}
