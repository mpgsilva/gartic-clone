import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ConfiguracaoSala, Jogador, MensagemChat, Palavra, Sala, Traco } from './game-types'
import {
  AVATARES,
  CONFIG_PADRAO,
  calcularPontosAcerto,
  calcularPontosDesenhista,
  gerarId,
  gerarPalavraOculta,
  verificarResposta,
} from './game-types'
import { contemPalavraOfensiva } from './filtro-palavras'
import { sortearPalavras } from './palavras'

type RoomAction =
  | { type: 'START_GAME'; playerId: string }
  | { type: 'ADD_BOT'; playerId: string }
  | { type: 'REMOVE_BOT'; playerId: string; botId: string }
  | { type: 'CHOOSE_WORD'; playerId: string; palavra: Palavra }
  | { type: 'SEND_MESSAGE'; playerId: string; texto: string }
  | { type: 'UPDATE_DRAWING'; playerId: string; tracos: Traco[] }
  | { type: 'REPORT_DRAWING'; playerId: string }
  | { type: 'GIVE_HINT'; playerId: string }
  | { type: 'NEXT_ROUND'; playerId: string }
  | { type: 'LEAVE_ROOM'; playerId: string }

interface InternalRoom {
  sala: Sala
  timerAtualizadoEm: number
}

type RoomStore = Map<string, InternalRoom>
const ROOMS_DIR = join(process.cwd(), '.data')
const ROOMS_FILE = join(ROOMS_DIR, 'rooms.json')

declare global {
  // eslint-disable-next-line no-var
  var __garticRooms: RoomStore | undefined
}

function loadRoomsFromDisk(): RoomStore {
  try {
    if (!existsSync(ROOMS_FILE)) {
      return new Map<string, InternalRoom>()
    }

    const content = readFileSync(ROOMS_FILE, 'utf8')
    if (!content.trim()) {
      return new Map<string, InternalRoom>()
    }

    const parsed = JSON.parse(content) as Array<[string, InternalRoom]>
    return new Map<string, InternalRoom>(parsed)
  } catch {
    return new Map<string, InternalRoom>()
  }
}

function saveRoomsToDisk() {
  mkdirSync(ROOMS_DIR, { recursive: true })
  writeFileSync(ROOMS_FILE, JSON.stringify(Array.from(rooms.entries())), 'utf8')
}

const rooms: RoomStore = globalThis.__garticRooms ?? loadRoomsFromDisk()

if (!globalThis.__garticRooms) {
  globalThis.__garticRooms = rooms
}

function criarMensagemSistema(texto: string): MensagemChat {
  return {
    id: gerarId(),
    jogadorId: 'sistema',
    jogadorNome: 'Sistema',
    texto,
    tipo: 'sistema',
    timestamp: Date.now(),
  }
}

function criarJogador(nome: string, avatar?: string, ehEspectador = false): Jogador {
  return {
    id: gerarId(),
    nome,
    avatar: avatar ?? AVATARES[Math.floor(Math.random() * AVATARES.length)],
    pontos: 0,
    acertouRodada: false,
    estaDigitando: false,
    estaConectado: true,
    ehEspectador,
  }
}

function getInternalRoom(codigo: string): InternalRoom | null {
  const room = rooms.get(codigo) ?? loadRoomsFromDisk().get(codigo) ?? null
  if (!room) return null
  if (!rooms.has(codigo)) {
    rooms.set(codigo, room)
  }
  reconcileRoom(room)
  return room
}

function revealAutomaticHints(room: InternalRoom, previousTime: number, nextTime: number) {
  const rodada = room.sala.rodadaAtual
  if (!rodada) return

  const total = rodada.tempoTotal
  const crossedHalf = previousTime > total * 0.5 && nextTime <= total * 0.5
  const crossedQuarter = previousTime > total * 0.25 && nextTime <= total * 0.25

  let letras = [...rodada.letrasReveladas]

  if (crossedHalf && letras.length === 0 && rodada.palavra.texto.length > 0) {
    letras = [0]
  }

  if (crossedQuarter && letras.length <= 1) {
    const adicionais: number[] = []
    for (let i = 0; i < rodada.palavra.texto.length; i++) {
      if (rodada.palavra.texto[i] !== ' ' && !letras.includes(i)) {
        adicionais.push(i)
      }
      if (adicionais.length === 2) break
    }
    letras = [...letras, ...adicionais]
  }

  rodada.letrasReveladas = letras
}

function finishRound(room: InternalRoom, texto: string) {
  const rodada = room.sala.rodadaAtual
  if (!rodada) return

  const pontosDesenhista = calcularPontosDesenhista(rodada.ordemAcertos.length)

  room.sala.jogadores = room.sala.jogadores.map((jogador) =>
    jogador.id === rodada.desenhistaId
      ? { ...jogador, pontos: jogador.pontos + pontosDesenhista }
      : jogador,
  )

  room.sala.estado = 'fim_rodada'
  rodada.tempoRestante = Math.max(0, rodada.tempoRestante)
  room.sala.mensagens.push(criarMensagemSistema(texto))
  room.timerAtualizadoEm = Date.now()
  saveRoomsToDisk()
}

function reconcileRoom(room: InternalRoom) {
  const rodada = room.sala.rodadaAtual
  if (room.sala.estado !== 'desenhando' || !rodada) {
    room.timerAtualizadoEm = Date.now()
    return
  }

  const now = Date.now()
  const elapsedSeconds = Math.floor((now - room.timerAtualizadoEm) / 1000)
  if (elapsedSeconds <= 0) return

  const previousTime = rodada.tempoRestante
  const nextTime = Math.max(0, previousTime - elapsedSeconds)

  revealAutomaticHints(room, previousTime, nextTime)
  rodada.tempoRestante = nextTime
  room.timerAtualizadoEm += elapsedSeconds * 1000

  if (nextTime <= 0) {
    finishRound(room, `Tempo esgotado! A palavra era: ${rodada.palavra.texto}`)
  }
}

function getDrawer(room: InternalRoom) {
  const drawerId = room.sala.rodadaAtual?.desenhistaId
  return room.sala.jogadores.find((jogador) => jogador.id === drawerId) ?? null
}

function startRound(room: InternalRoom, roundNumber: number, drawerIndex: number) {
  const drawer = room.sala.jogadores[drawerIndex]
  const palavras = sortearPalavras(2, room.sala.configuracao.dificuldade)

  room.sala.rodadaAtual = {
    numero: roundNumber,
    desenhistaId: drawer.id,
    palavra: palavras[0],
    tempoRestante: room.sala.configuracao.tempoPorRodada,
    tempoTotal: room.sala.configuracao.tempoPorRodada,
    letrasReveladas: [],
    dicasUsadas: 0,
    denuncias: [],
    ordemAcertos: [],
    opcoesPalavras: palavras,
  }
  room.sala.estado = 'escolhendo_palavra'
  room.sala.historicoDesenho = []
  room.sala.jogadores = room.sala.jogadores.map((jogador) => ({
    ...jogador,
    acertouRodada: false,
    ehEspectador: false,
  }))
  room.timerAtualizadoEm = Date.now()
}

function ensureHost(room: InternalRoom) {
  if (!room.sala.jogadores.some((jogador) => jogador.id === room.sala.hostId)) {
    room.sala.hostId = room.sala.jogadores[0]?.id ?? ''
  }
}

function syncPlayerFlags(room: InternalRoom, playerId: string) {
  const synced = room.sala.jogadores.find((jogador) => jogador.id === playerId)
  return synced ?? null
}

export function getRoom(codigo: string): Sala | null {
  return getInternalRoom(codigo)?.sala ?? null
}

export function createRoom(codigo: string, nome: string, avatar?: string, config?: Partial<ConfiguracaoSala>) {
  const existente = getInternalRoom(codigo)
  if (existente) {
    return { sala: existente.sala, jogador: existente.sala.jogadores[0], created: false as const }
  }

  const host = criarJogador(nome, avatar)
  const sala: Sala = {
    codigo,
    hostId: host.id,
    jogadores: [host],
    configuracao: { ...CONFIG_PADRAO, ...config },
    estado: 'aguardando',
    rodadaAtual: null,
    rodadasJogadas: 0,
    historicoDesenho: [],
    mensagens: [criarMensagemSistema(`Sala criada! Codigo: ${codigo}`)],
  }

  rooms.set(codigo, { sala, timerAtualizadoEm: Date.now() })
  saveRoomsToDisk()
  return { sala, jogador: host, created: true as const }
}

export function joinRoom(codigo: string, nome: string, avatar?: string) {
  const room = getInternalRoom(codigo)
  if (!room) return null

  const jogadorExistente = room.sala.jogadores.find((jogador) => jogador.nome === nome)
  if (jogadorExistente) {
    jogadorExistente.estaConectado = true
    return { sala: room.sala, jogador: jogadorExistente }
  }

  const jogador = criarJogador(nome, avatar, room.sala.estado !== 'aguardando')
  room.sala.jogadores.push(jogador)
  room.sala.mensagens.push(criarMensagemSistema(`${jogador.nome} entrou na sala!`))
  saveRoomsToDisk()

  return { sala: room.sala, jogador }
}

export function performRoomAction(codigo: string, action: RoomAction) {
  const room = getInternalRoom(codigo)
  if (!room) {
    return { ok: false as const, status: 404, error: 'sala nao encontrada' }
  }

  const player = room.sala.jogadores.find((jogador) => jogador.id === action.playerId)
  if (!player) {
    return { ok: false as const, status: 404, error: 'jogador nao encontrado' }
  }

  switch (action.type) {
    case 'ADD_BOT': {
      if (player.id !== room.sala.hostId) {
        return { ok: false as const, status: 403, error: 'apenas o host pode adicionar bots' }
      }
      if (room.sala.jogadores.length >= room.sala.configuracao.maxJogadores) {
        return { ok: false as const, status: 400, error: 'sala cheia' }
      }

      const botCount = room.sala.jogadores.filter((jogador) => jogador.nome.startsWith('Bot ')).length
      const bot = criarJogador(`Bot ${botCount + 1}`, AVATARES[(room.sala.jogadores.length + 5) % AVATARES.length])
      room.sala.jogadores.push(bot)
      room.sala.mensagens.push(criarMensagemSistema(`${bot.nome} entrou na sala! (Bot para teste)`))
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'REMOVE_BOT': {
      if (player.id !== room.sala.hostId) {
        return { ok: false as const, status: 403, error: 'apenas o host pode remover bots' }
      }

      const bot = room.sala.jogadores.find((jogador) => jogador.id === action.botId && jogador.nome.startsWith('Bot '))
      if (!bot) {
        return { ok: false as const, status: 404, error: 'bot nao encontrado' }
      }

      room.sala.jogadores = room.sala.jogadores.filter((jogador) => jogador.id !== action.botId)
      room.sala.mensagens.push(criarMensagemSistema(`${bot.nome} foi removido da sala.`))
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'START_GAME': {
      if (player.id !== room.sala.hostId) {
        return { ok: false as const, status: 403, error: 'apenas o host pode iniciar' }
      }
      if (room.sala.jogadores.length < 2) {
        return { ok: false as const, status: 400, error: 'minimo de 2 jogadores para iniciar' }
      }

      startRound(room, 1, 0)
      const drawer = getDrawer(room)
      room.sala.mensagens.push(
        criarMensagemSistema(`O jogo comecou! ${drawer?.nome} esta escolhendo uma palavra...`),
      )
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'CHOOSE_WORD': {
      const rodada = room.sala.rodadaAtual
      if (room.sala.estado !== 'escolhendo_palavra' || !rodada) {
        return { ok: false as const, status: 400, error: 'nao ha palavra para escolher agora' }
      }
      if (rodada.desenhistaId !== player.id) {
        return { ok: false as const, status: 403, error: 'apenas o desenhista pode escolher' }
      }

      const palavraValida = rodada.opcoesPalavras?.find((opcao) => opcao.texto === action.palavra.texto)
      if (!palavraValida) {
        return { ok: false as const, status: 400, error: 'palavra invalida' }
      }

      rodada.palavra = palavraValida
      rodada.opcoesPalavras = undefined
      rodada.tempoRestante = rodada.tempoTotal
      room.sala.estado = 'desenhando'
      room.timerAtualizadoEm = Date.now()
      room.sala.mensagens.push(
        criarMensagemSistema(
          `${player.nome} escolheu a palavra! A palavra tem ${palavraValida.texto.length} letras. Categoria: ${palavraValida.categoria}`,
        ),
      )
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'SEND_MESSAGE': {
      const texto = action.texto.trim()
      if (!texto) {
        return { ok: false as const, status: 400, error: 'mensagem vazia' }
      }
      if (contemPalavraOfensiva(texto)) {
        return { ok: false as const, status: 400, error: 'mensagem contem palavras inapropriadas' }
      }

      const rodada = room.sala.rodadaAtual
      const ehDesenhista = rodada?.desenhistaId === player.id
      const jogadorAtualizado = syncPlayerFlags(room, player.id) ?? player

      if (ehDesenhista && room.sala.estado === 'desenhando') {
        return { ok: false as const, status: 400, error: 'voce e o desenhista e nao pode falar' }
      }

      if (jogadorAtualizado.acertouRodada) {
        room.sala.mensagens.push({
          id: gerarId(),
          jogadorId: jogadorAtualizado.id,
          jogadorNome: jogadorAtualizado.nome,
          texto,
          tipo: 'mensagem',
          timestamp: Date.now(),
        })
        saveRoomsToDisk()
        return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
      }

      if (rodada && room.sala.estado === 'desenhando') {
        const resultado = verificarResposta(texto, rodada.palavra.texto)

        if (resultado === 'correta') {
          const posicao = rodada.ordemAcertos.length
          const pontos = calcularPontosAcerto(
            posicao,
            rodada.tempoRestante,
            rodada.tempoTotal,
            rodada.palavra.dificuldade,
          )

          rodada.ordemAcertos.push(jogadorAtualizado.id)
          room.sala.jogadores = room.sala.jogadores.map((jogador) =>
            jogador.id === jogadorAtualizado.id
              ? { ...jogador, pontos: jogador.pontos + pontos, acertouRodada: true }
              : jogador,
          )
          room.sala.mensagens.push({
            id: gerarId(),
            jogadorId: jogadorAtualizado.id,
            jogadorNome: jogadorAtualizado.nome,
            texto: `Acertou! +${pontos} pontos`,
            tipo: 'acerto',
            timestamp: Date.now(),
          })

          const todosAcertaram = room.sala.jogadores
            .filter((jogador) => jogador.id !== rodada.desenhistaId && !jogador.ehEspectador)
            .every((jogador) => jogador.acertouRodada)

          if (todosAcertaram) {
            finishRound(room, `Todos acertaram! A palavra era: ${rodada.palavra.texto}`)
          }

          saveRoomsToDisk()
          return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
        }

        if (resultado === 'quase') {
          room.sala.mensagens.push({
            id: gerarId(),
            jogadorId: jogadorAtualizado.id,
            jogadorNome: jogadorAtualizado.nome,
            texto,
            tipo: 'quase',
            timestamp: Date.now(),
          })
          saveRoomsToDisk()
          return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
        }
      }

      room.sala.mensagens.push({
        id: gerarId(),
        jogadorId: jogadorAtualizado.id,
        jogadorNome: jogadorAtualizado.nome,
        texto,
        tipo: 'mensagem',
        timestamp: Date.now(),
      })
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'UPDATE_DRAWING': {
      const rodada = room.sala.rodadaAtual
      if (room.sala.estado !== 'desenhando' || !rodada || rodada.desenhistaId !== player.id) {
        return { ok: false as const, status: 403, error: 'apenas o desenhista pode atualizar o desenho' }
      }
      room.sala.historicoDesenho = action.tracos
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'REPORT_DRAWING': {
      const rodada = room.sala.rodadaAtual
      if (!rodada || room.sala.estado !== 'desenhando') {
        return { ok: false as const, status: 400, error: 'nao ha rodada para denunciar' }
      }
      if (rodada.desenhistaId === player.id || rodada.denuncias.includes(player.id)) {
        return { ok: false as const, status: 400, error: 'denuncia invalida' }
      }

      rodada.denuncias.push(player.id)
      room.sala.mensagens.push(
        criarMensagemSistema(`${player.nome} denunciou o desenho (${rodada.denuncias.length}/5)`),
      )

      if (rodada.denuncias.length >= 5) {
        finishRound(room, `Rodada encerrada por denuncias! A palavra era: ${rodada.palavra.texto}`)
      }

      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'GIVE_HINT': {
      const rodada = room.sala.rodadaAtual
      if (!rodada || room.sala.estado !== 'desenhando') {
        return { ok: false as const, status: 400, error: 'nao ha rodada ativa' }
      }
      if (rodada.desenhistaId !== player.id) {
        return { ok: false as const, status: 403, error: 'apenas o desenhista pode dar dica' }
      }
      if (rodada.dicasUsadas >= 3) {
        return { ok: false as const, status: 400, error: 'limite de dicas atingido' }
      }

      const naoReveladas: number[] = []
      for (let i = 0; i < rodada.palavra.texto.length; i++) {
        if (rodada.palavra.texto[i] !== ' ' && !rodada.letrasReveladas.includes(i)) {
          naoReveladas.push(i)
        }
      }
      if (naoReveladas.length === 0) {
        return { ok: false as const, status: 400, error: 'todas as letras ja foram reveladas' }
      }

      const index = naoReveladas[Math.floor(Math.random() * naoReveladas.length)]
      rodada.letrasReveladas.push(index)
      rodada.dicasUsadas += 1
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'NEXT_ROUND': {
      if (room.sala.estado !== 'fim_rodada') {
        return { ok: false as const, status: 400, error: 'a rodada ainda nao terminou' }
      }
      if (player.id !== room.sala.hostId) {
        return { ok: false as const, status: 403, error: 'apenas o host pode avancar a rodada' }
      }

      const rodadaAtual = room.sala.rodadaAtual
      if (!rodadaAtual) {
        return { ok: false as const, status: 400, error: 'rodada atual invalida' }
      }

      const proxNumRodada = rodadaAtual.numero + 1
      if (proxNumRodada > room.sala.configuracao.numeroRodadas) {
        room.sala.estado = 'fim_jogo'
        room.sala.mensagens.push(criarMensagemSistema('Fim de jogo! Veja o ranking final.'))
        saveRoomsToDisk()
        return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
      }

      const indexAtual = room.sala.jogadores.findIndex((jogador) => jogador.id === rodadaAtual.desenhistaId)
      const proxIndex = (indexAtual + 1) % room.sala.jogadores.length
      startRound(room, proxNumRodada, proxIndex)
      const drawer = getDrawer(room)
      room.sala.rodadasJogadas = proxNumRodada - 1
      room.sala.mensagens.push(
        criarMensagemSistema(`Rodada ${proxNumRodada}! ${drawer?.nome} esta escolhendo uma palavra...`),
      )
      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: syncPlayerFlags(room, player.id) }
    }

    case 'LEAVE_ROOM': {
      room.sala.jogadores = room.sala.jogadores.filter((jogador) => jogador.id !== player.id)
      room.sala.mensagens.push(criarMensagemSistema(`${player.nome} saiu da sala.`))

      if (room.sala.jogadores.length === 0) {
        rooms.delete(codigo)
        saveRoomsToDisk()
        return { ok: true as const, sala: null, jogadorAtual: null }
      }

      ensureHost(room)

      if (room.sala.rodadaAtual?.desenhistaId === player.id && room.sala.estado !== 'fim_jogo') {
        finishRound(room, `Rodada encerrada porque ${player.nome} saiu da sala.`)
      }

      saveRoomsToDisk()
      return { ok: true as const, sala: room.sala, jogadorAtual: null }
    }
  }
}
