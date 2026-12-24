import { NextRequest, NextResponse } from 'next/server'
import { syncAllReviews } from '@/lib/reviews/sync-service'

export const maxDuration = 60
export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/sync-reviews: run daily by Vercel Cron (vercel.json), which sends CRON_SECRET as a
 * Bearer token. Without CRON_SECRET in the environment nothing is allowed to run.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.error('[reviews] CRON_SECRET is not configured, so the daily sync cannot run')
    return NextResponse.json({ error: 'CRON_SECRET is not configured' }, { status: 503 })
  }
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const stats = await syncAllReviews()
  if (stats.errors.length > 0) console.error('[reviews] sync finished with errors:', JSON.stringify(stats))
  else console.log('[reviews] sync finished:', JSON.stringify(stats))
  return NextResponse.json(stats, { status: stats.errors.length > 0 ? 500 : 200 })
}
