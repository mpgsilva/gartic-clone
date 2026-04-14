import { NextResponse } from 'next/server'
import { getRoom } from '@/lib/room-store'

interface RouteContext {
  params: Promise<{
    codigo: string
  }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { codigo } = await context.params
  const sala = getRoom(codigo)

  if (!sala) {
    return NextResponse.json({ error: 'sala nao encontrada' }, { status: 404 })
  }

  return NextResponse.json({ sala })
}
