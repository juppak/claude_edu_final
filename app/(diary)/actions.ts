'use server'

import { revalidatePath } from 'next/cache'

import { diaryDate } from '@/lib/diary-date'
import { createClient } from '@/lib/server'

const SAVE_FAILED = '저장하지 못했어요. 쓰던 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'
const UNIQUE_VIOLATION = '23505'

/**
 * Saves today's diary. `editing` is the date of the diary being changed, or null
 * for a new one, which belongs to the diary day it is saved on.
 */
export async function saveDiary(content: string, editing: string | null): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) return { error: '로그인이 풀렸어요. 쓰던 내용을 복사해 둔 뒤 다시 로그인해 주세요.' }

  if (editing) {
    const { data: rows, error } = await supabase
      .from('diaries')
      .update({ content })
      .eq('entry_date', editing)
      .select('entry_date')
    if (error) return { error: SAVE_FAILED }
    // The database lets only the current diary day change.
    if (rows.length === 0) return { error: '하루가 끝나서 이 일기는 더 고칠 수 없어요.' }
  } else {
    const { error } = await supabase.from('diaries').insert({ entry_date: diaryDate(new Date()), content })
    if (error?.code === UNIQUE_VIOLATION) {
      return { error: '오늘 일기가 이미 있어요. 쓰던 내용을 복사해 둔 뒤 새로고침해 주세요.' }
    }
    if (error) return { error: SAVE_FAILED }
  }

  revalidatePath('/', 'layout')
  return {}
}

export async function setAiConsent(agreed: boolean): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) return { error: '다시 로그인해 주세요.' }

  const { error } = await supabase
    .from('profiles')
    .update({ ai_consent_at: agreed ? new Date().toISOString() : null })
    .eq('id', userId)
  if (error) return { error: '바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.' }

  revalidatePath('/', 'layout')
  return {}
}
