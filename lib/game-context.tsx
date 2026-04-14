'use client';

import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { Jogador, Palavra, Sala, Traco } from './game-types';

interface GameState {
  sala: Sala | null;
  jogadorAtual: Jogador | null;
  conectado: boolean;
  erro: string | null;
}

const estadoInicial: GameState = {
  sala: null,
  jogadorAtual: null,
  conectado: false,
  erro: null,
};

type GameAction =
  | { type: 'CONECTAR_SALA'; payload: { sala: Sala; jogadorAtual: Jogador } }
  | { type: 'SALA_ATUALIZADA'; payload: Sala }
  | { type: 'SAIR_SALA' }
  | { type: 'ERRO'; payload: string }
  | { type: 'LIMPAR_ERRO' };

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'CONECTAR_SALA':
      return {
        ...state,
        sala: action.payload.sala,
        jogadorAtual: action.payload.jogadorAtual,
        conectado: true,
        erro: null,
      };

    case 'SALA_ATUALIZADA': {
      const jogadorAtual = state.jogadorAtual
        ? action.payload.jogadores.find((jogador) => jogador.id === state.jogadorAtual?.id) ?? state.jogadorAtual
        : null;

      return {
        ...state,
        sala: action.payload,
        jogadorAtual,
        conectado: true,
        erro: null,
      };
    }

    case 'SAIR_SALA':
      return { ...estadoInicial };

    case 'ERRO':
      return {
        ...state,
        erro: action.payload,
      };

    case 'LIMPAR_ERRO':
      return {
        ...state,
        erro: null,
      };

    default:
      return state;
  }
}

type ServerActionType =
  | 'START_GAME'
  | 'ADD_BOT'
  | 'REMOVE_BOT'
  | 'CHOOSE_WORD'
  | 'SEND_MESSAGE'
  | 'UPDATE_DRAWING'
  | 'REPORT_DRAWING'
  | 'GIVE_HINT'
  | 'NEXT_ROUND'
  | 'LEAVE_ROOM'

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  adicionarBot: () => Promise<void>;
  removerBot: (botId: string) => Promise<void>;
  iniciarJogo: () => Promise<void>;
  escolherPalavra: (palavra: Palavra) => Promise<void>;
  enviarMensagem: (texto: string) => Promise<void>;
  atualizarDesenho: (tracos: Traco[]) => Promise<void>;
  denunciar: () => Promise<void>;
  liberarDica: () => Promise<void>;
  proximaRodada: () => Promise<void>;
  sairSala: () => Promise<void>;
  limparErro: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, estadoInicial);

  const executarAcaoServidor = async (
    type: ServerActionType,
    payload?: { palavra?: Palavra; texto?: string; tracos?: Traco[]; botId?: string },
  ) => {
    if (!state.sala || !state.jogadorAtual) {
      dispatch({ type: 'ERRO', payload: 'Sala ou jogador nao inicializados.' });
      return;
    }

    try {
      const response = await fetch(`/api/rooms/${state.sala.codigo}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          playerId: state.jogadorAtual.id,
          ...payload,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        sala?: Sala | null;
        jogadorAtual?: Jogador | null;
      };

      if (!response.ok) {
        dispatch({ type: 'ERRO', payload: data.error ?? 'Falha ao sincronizar com o servidor.' });
        return;
      }

      if (type === 'LEAVE_ROOM') {
        dispatch({ type: 'SAIR_SALA' });
        return;
      }

      if (data.sala && data.jogadorAtual) {
        dispatch({ type: 'CONECTAR_SALA', payload: { sala: data.sala, jogadorAtual: data.jogadorAtual } });
      } else if (data.sala) {
        dispatch({ type: 'SALA_ATUALIZADA', payload: data.sala });
      }
    } catch {
      dispatch({ type: 'ERRO', payload: 'Falha de conexao com o servidor local.' });
    }
  };

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        adicionarBot: () => executarAcaoServidor('ADD_BOT'),
        removerBot: (botId) => executarAcaoServidor('REMOVE_BOT', { botId }),
        iniciarJogo: () => executarAcaoServidor('START_GAME'),
        escolherPalavra: (palavra) => executarAcaoServidor('CHOOSE_WORD', { palavra }),
        enviarMensagem: (texto) => executarAcaoServidor('SEND_MESSAGE', { texto }),
        atualizarDesenho: (tracos) => executarAcaoServidor('UPDATE_DRAWING', { tracos }),
        denunciar: () => executarAcaoServidor('REPORT_DRAWING'),
        liberarDica: () => executarAcaoServidor('GIVE_HINT'),
        proximaRodada: () => executarAcaoServidor('NEXT_ROUND'),
        sairSala: () => executarAcaoServidor('LEAVE_ROOM'),
        limparErro: () => dispatch({ type: 'LIMPAR_ERRO' }),
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame deve ser usado dentro de GameProvider');
  }
  return context;
}
