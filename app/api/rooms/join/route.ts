import { NextResponse } from 'next/server'
import { joinRoom } from '@/lib/room-store'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      codigo?: string
      nome?: string
      avatar?: string
    }

    if (!body.codigo || !body.nome) {
      return NextResponse.json({ error: 'codigo e nome sao obrigatorios' }, { status: 400 })
    }

    const result = joinRoom(body.codigo, body.nome, body.avatar)

    if (!result) {
      return NextResponse.json({ error: 'sala nao encontrada' }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: 'falha ao entrar na sala' }, { status: 500 })
  }
}
