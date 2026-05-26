//src/app/api/projects/[id]/tasks/[taskId]/route.ts

import { NextRequest, NextResponse } from 'next/server'

const API_URL = 'http://localhost:8000'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  const { id, taskId } = await params
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ success: false }, { status: 401 })

  const body = await request.json()
  const res = await fetch(`${API_URL}/projects/${id}/tasks/${taskId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  const { id, taskId } = await params
  const token = request.cookies.get('token')?.value
  if (!token) return NextResponse.json({ success: false }, { status: 401 })

  const res = await fetch(`${API_URL}/projects/${id}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}