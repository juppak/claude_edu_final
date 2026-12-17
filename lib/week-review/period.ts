import type { SupabaseClient } from '@supabase/supabase-js'

import { diaryDate, isWeekClosed, isWeekStart, starterDays, weekEnd } from '@/lib/diary-date'

export const FIRST_REVIEW = 'first'

/** The three days of a new user's first look back. */
export async function getStarterDays(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase.from('profiles').select('created_at').eq('id', userId).single().throwOnError()
  return starterDays(diaryDate(new Date(data.created_at)))
}

/** The days a review covers: a finished week by its Monday, or the first look back. */
export async function findPeriod(supabase: SupabaseClient, userId: string, key: string, now: Date) {
  if (key === FIRST_REVIEW) {
    const days = await getStarterDays(supabase, userId)
    return { isFirst: true, from: days[0], to: days[2] }
  }
  if (!isWeekStart(key) || !isWeekClosed(key, now)) return null
  return { isFirst: false, from: key, to: weekEnd(key) }
}
