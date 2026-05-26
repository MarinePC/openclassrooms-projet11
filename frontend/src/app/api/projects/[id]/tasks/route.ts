//src/app/api/projects/[id]/tasks/route.ts

import { NextRequest, NextResponse } from 'next/server'

const API_URL = 'http://localhost:8000'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ success: false }, { status: 401 })

  const res = await fetch(`${API_URL}/projects/${id}/tasks`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ success: false }, { status: 401 })

  const body = await request.json()
  const res = await fetch(`${API_URL}/projects/${id}/tasks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}