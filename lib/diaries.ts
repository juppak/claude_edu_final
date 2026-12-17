import { redirect } from 'next/navigation'

import { weekEnd, weekStart } from '@/lib/diary-date'
import { createClient } from '@/lib/server'

export type Diary = { entry_date: string; content: string }
type Client = Awaited<ReturnType<typeof createClient>>

/** The signed-in user, or a redirect to the sign-in page. */
export async function requireUser(path: string) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) redirect(`/auth/login?next=${encodeURIComponent(path)}`)
  return { supabase, userId }
}

/** Oldest first. Row level security limits the result to the user's own diaries. */
export async function getDiaries(supabase: Client, from = '0001-01-01', to = '9999-12-31') {
  const { data } = await supabase
    .from('diaries')
    .select('entry_date, content')
    .gte('entry_date', from)
    .lte('entry_date', to)
    .order('entry_date')
    .throwOnError()
  return data as Diary[]
}

/** A user's very first week starts on the day of the first diary, not on Monday. */
export async function getWeekRange(supabase: Client, start: string) {
  const { data } = await supabase
    .from('diaries')
    .select('entry_date')
    .order('entry_date')
    .limit(1)
    .maybeSingle()
    .throwOnError()
  const first: string | undefined = data?.entry_date
  return { from: first && weekStart(first) === start ? first : start, to: weekEnd(start) }
}
