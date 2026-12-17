'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/server'

export type UpdateProfileState = { status: 'idle' | 'saved' | 'error'; message?: string }

export async function updateDisplayName(
  _prev: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const supabase = await createClient()

  // Verify the user on the server; never trust client state for authorization.
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) return { status: 'error', message: '다시 로그인해 주세요.' }

  const displayName = String(formData.get('display_name') ?? '').trim()

  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName === '' ? null : displayName })
    .eq('id', userId)

  if (error) return { status: 'error', message: '저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.' }

  revalidatePath('/settings')
  return { status: 'saved', message: '저장했어요.' }
}
