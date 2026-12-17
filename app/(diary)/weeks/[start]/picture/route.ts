import { createClient } from '@/lib/server'
import { PICTURE_BUCKET, picturePath } from '@/lib/week-review/make'

export async function GET(_request: Request, { params }: { params: Promise<{ start: string }> }) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) return new Response(null, { status: 401 })

  const { start } = await params
  const { data: picture } = await supabase.storage
    .from(PICTURE_BUCKET)
    .download(picturePath(userId, start))
  if (!picture) return new Response(null, { status: 404 })
  return new Response(picture, {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store' },
  })
}
