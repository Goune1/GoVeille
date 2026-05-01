import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const bulkSchema = z.object({
  sources: z
    .array(
      z.object({
        name: z.string().min(1).max(100),
        url: z.string().url(),
        type: z.enum(['rss', 'web']),
        keywords: z.array(z.string().min(1)).min(1).max(20),
      })
    )
    .min(1)
    .max(20),
})

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const body: unknown = await request.json()
  const parsed = bulkSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const rows = parsed.data.sources.map((s) => ({ ...s, user_id: user.id, active: true }))

  const { data, error } = await supabase.from('sources').insert(rows).select()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ created: data?.length ?? 0, sources: data }, { status: 201 })
}
