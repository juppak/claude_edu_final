import type { SupabaseClient } from '@supabase/supabase-js'

import { AiError, drawWeekImage, readWeekTone, writeWeekReview } from './ai'
import { findPeriod } from './period'
import { MIN_REVIEW_DAYS } from './view'

export const PICTURE_BUCKET = 'week-pictures'
export const picturePath = (userId: string, key: string) => `${userId}/${key}.jpg`

// Longer than both AI timeouts together, so only an abandoned claim expires.
const CLAIM_MS = 4 * 60 * 1000
const UNIQUE_VIOLATION = '23505'
// Raised by the database when the user has no AI attempts left today.
const ATTEMPT_LIMIT = 'PT429'
const COLUMNS = 'tone, scene, has_picture'

/**
 * Makes whatever the period's review still lacks. One request at a time holds the
 * claim on a review, and it saves only while it still holds that claim.
 */
export async function makeWeekReview(
  supabase: SupabaseClient,
  userId: string,
  key: string,
  now: Date
): Promise<'done' | 'busy' | 'limited' | 'unavailable'> {
  const period = await findPeriod(supabase, userId, key, now)
  if (!period) return 'unavailable'

  const hasConsent = async () =>
    (await supabase.from('profiles').select('ai_consent_at').eq('id', userId).single().throwOnError())
      .data.ai_consent_at !== null

  const [consented, { data: entries }] = await Promise.all([
    hasConsent(),
    supabase
      .from('diaries')
      .select('date:entry_date, content')
      .gte('entry_date', period.from)
      .lte('entry_date', period.to)
      .order('entry_date')
      .throwOnError(),
  ])
  const isShort = entries.length < MIN_REVIEW_DAYS
  if (!consented || entries.length === 0 || (isShort && period.isFirst)) return 'unavailable'

  const reviews = () => supabase.from('week_reviews')
  const row = { week_start: period.from, is_first: period.isFirst }
  const claim = now.toISOString()
  const save = async (values: Record<string, unknown>) =>
    (
      await reviews()
        .update(values)
        .match(row)
        .eq('claimed_at', claim)
        .select(COLUMNS)
        .maybeSingle()
        .throwOnError()
    ).data

  let review
  const { error } = await reviews().insert({ ...row, claimed_at: claim })
  if (!error) {
    review = await save({ failure: null })
  } else if (error.code === UNIQUE_VIOLATION) {
    const expired = new Date(now.getTime() - CLAIM_MS).toISOString()
    const reclaimed = await reviews()
      .update({ claimed_at: claim, failure: null })
      .match(row)
      .eq('has_picture', false)
      // A short week is finished by its tone, and a crisis week never gets a picture.
      .or(isShort ? 'tone.is.null' : 'tone.is.null,tone.neq.crisis')
      .or(`claimed_at.is.null,claimed_at.lt.${expired}`)
      .select(COLUMNS)
      .maybeSingle()
    if (reclaimed.error?.code === ATTEMPT_LIMIT) return 'limited'
    if (reclaimed.error) throw reclaimed.error
    review = reclaimed.data
  } else if (error.code === ATTEMPT_LIMIT) {
    return 'limited'
  } else {
    throw error
  }
  if (!review) {
    const { data } = await reviews().select('claimed_at').match(row).single().throwOnError()
    return data.claimed_at ? 'busy' : 'done'
  }

  try {
    if (!review.tone && isShort) {
      review = await save({ tone: await readWeekTone(entries) })
      if (!review) return 'busy'
    } else if (!review.tone) {
      const { tone, title, summary, moments, scene } = await writeWeekReview(entries)
      // A crisis week shows fixed guidance, so its generated text is not stored.
      review = await save(tone === 'crisis' ? { tone } : { tone, title, summary, moments, scene })
      if (!review) return 'busy'
    }
    // The user may have withdrawn consent while the text was being written.
    const hasPicture = !isShort && review.tone !== 'crisis' && (await hasConsent())
    if (hasPicture) {
      const picture = await drawWeekImage(review.scene)
      const { error } = await supabase.storage
        .from(PICTURE_BUCKET)
        .upload(picturePath(userId, key), picture, { contentType: 'image/jpeg', upsert: true })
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
