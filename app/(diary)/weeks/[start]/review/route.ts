import { createClient } from '@/lib/server'
import { makeWeekReview } from '@/lib/week-review/make'

// Writing and drawing may each take up to 90 seconds.
export const maxDuration = 200

export async function POST(_request: Request, { params }: { params: Promise<{ start: string }> }) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) return new Response(null, { status: 401 })

  const { start } = await params
  return Response.json({ status: await makeWeekReview(supabase, userId, start, new Date()) })
}
