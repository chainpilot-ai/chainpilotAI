import { NextRequest, NextResponse } from 'next/server'

const BASE = 'https://li.quest/v1'

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  const key = process.env.NEXT_PUBLIC_LIFI_API_KEY

  const res = await fetch(`${BASE}/chains?${params.toString()}`, {
    headers: key ? { 'x-lifi-api-key': key } : {},
    next: { revalidate: 3600 },
  })

  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
