import { NextResponse } from 'next/server'
import type { Palavra, Traco } from '@/lib/game-types'
import { performRoomAction } from '@/lib/room-store'

interface RouteContext {
  params: Promise<{
    codigo: string
  }>
}

type RequestBody =
  | { type: 'START_GAME'; playerId?: string }
  | { type: 'ADD_BOT'; playerId?: string }
  | { type: 'REMOVE_BOT'; playerId?: string; botId?: string }
  | { type: 'CHOOSE_WORD'; playerId?: string; palavra?: Palavra }
  | { type: 'SEND_MESSAGE'; playerId?: string; texto?: string }
  | { type: 'UPDATE_DRAWING'; playerId?: string; tracos?: Traco[] }
  | { type: 'REPORT_DRAWING'; playerId?: string }
  | { type: 'GIVE_HINT'; playerId?: string }
  | { type: 'NEXT_ROUND'; playerId?: string }
  | { type: 'LEAVE_ROOM'; playerId?: string }

export async function POST(request: Request, context: RouteContext) {
  const { codigo } = await context.params

  try {
    const body = (await request.json()) as RequestBody

    if (!body.playerId) {
      return NextResponse.json({ error: 'playerId obrigatorio' }, { status: 400 })
    }

    let result: ReturnType<typeof performRoomAction> | null = null

    switch (body.type) {
      case 'CHOOSE_WORD':
        if (!body.palavra) break
        result = performRoomAction(codigo, { type: body.type, playerId: body.playerId, palavra: body.palavra })
        break
      case 'SEND_MESSAGE':
        if (typeof body.texto !== 'string') break
        result = performRoomAction(codigo, { type: body.type, playerId: body.playerId, texto: body.texto })
        break
      case 'UPDATE_DRAWING':
        if (!Array.isArray(body.tracos)) break
        result = performRoomAction(codigo, { type: body.type, playerId: body.playerId, tracos: body.tracos })
        break
      case 'REMOVE_BOT':
        if (typeof body.botId !== 'string') break
        result = performRoomAction(codigo, { type: body.type, playerId: body.playerId, botId: body.botId })
        break
      case 'START_GAME':
      case 'ADD_BOT':
      case 'REPORT_DRAWING':
      case 'GIVE_HINT':
      case 'NEXT_ROUND':
      case 'LEAVE_ROOM':
        result = performRoomAction(codigo, { type: body.type, playerId: body.playerId })
        break
    }

    if (!result) {
      return NextResponse.json({ error: 'payload invalido' }, { status: 400 })
    }

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }

    return NextResponse.json({ sala: result.sala, jogadorAtual: result.jogadorAtual })
  } catch {
    return NextResponse.json({ error: 'falha ao processar acao da sala' }, { status: 500 })
  }
}
