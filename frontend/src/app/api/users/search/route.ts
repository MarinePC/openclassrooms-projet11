//src/app/api/users/search/route.ts


import { NextRequest, NextResponse } from 'next/server'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ success: false }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const query = searchParams.get('query') || ''

  const res = await fetch(`${API_URL}/users/search?query=${encodeURIComponent(query)}`, {
  headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}