import { NextResponse } from 'next/server'
import { createRoom } from '@/lib/room-store'
import type { ConfiguracaoSala } from '@/lib/game-types'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      codigo?: string
      nome?: string
      avatar?: string
      config?: Partial<ConfiguracaoSala>
    }

    if (!body.codigo || !body.nome) {
      return NextResponse.json({ error: 'codigo e nome sao obrigatorios' }, { status: 400 })
    }

    const result = createRoom(body.codigo, body.nome, body.avatar, body.config)
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: 'falha ao criar sala' }, { status: 500 })
  }
}
