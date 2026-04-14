'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GameProvider, useGame } from '@/lib/game-context';
import { SalaEspera } from '@/components/game/sala-espera';
import { JogoAtivo } from '@/components/game/jogo-ativo';
import { TelaFimJogo } from '@/components/game/tela-fim-jogo';
import type { ConfiguracaoSala, Jogador, Sala } from '@/lib/game-types';

function SalaContent() {
  const params = useParams();
  const router = useRouter();
  const codigo = params.codigo as string;
  const { state, dispatch } = useGame();
  const [inicializado, setInicializado] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const inicializacaoEmAndamento = useRef(false);

  useEffect(() => {
    if (state.sala) {
      sessionStorage.removeItem('gartic_jogador');
      sessionStorage.removeItem('gartic_config');
      setCarregando(false);
      setInicializado(true);
      return;
    }

    if (inicializado || inicializacaoEmAndamento.current) {
      setCarregando(false);
      return;
    }

    const jogadorData = sessionStorage.getItem('gartic_jogador');
    const configData = sessionStorage.getItem('gartic_config');

    if (!jogadorData) {
      router.replace('/');
      return;
    }

    try {
      const jogador = JSON.parse(jogadorData);
      const config: Partial<ConfiguracaoSala> = configData ? JSON.parse(configData) : {};

      inicializacaoEmAndamento.current = true;
      const endpoint = jogador.isHost ? '/api/rooms/create' : '/api/rooms/join';

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          codigo,
          nome: jogador.nome,
          avatar: jogador.avatar,
          config,
        }),
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error('Falha ao conectar na sala');
          }

          const data = (await response.json()) as { sala: Sala; jogador: Jogador };
          dispatch({ type: 'CONECTAR_SALA', payload: { sala: data.sala, jogadorAtual: data.jogador } });
          sessionStorage.removeItem('gartic_jogador');
          sessionStorage.removeItem('gartic_config');
          setInicializado(true);
          setCarregando(false);
        })
        .catch(() => {
          router.replace('/');
        });
    } catch {
      router.replace('/');
    }
  }, [codigo, inicializado, state.sala, dispatch, router]);

  useEffect(() => {
    if (!state.sala) return;

    const interval = setInterval(() => {
      fetch(`/api/rooms/${codigo}`)
        .then(async (response) => {
          if (!response.ok) return null;
          return (await response.json()) as { sala: Sala };
        })
        .then((data) => {
          if (data?.sala) {
            dispatch({ type: 'SALA_ATUALIZADA', payload: data.sala });
          }
        })
        .catch(() => {
          // Ignorar falhas transitórias de sincronização.
        });
    }, 250);

    return () => clearInterval(interval);
  }, [codigo, state.sala, dispatch]);

  if (carregando || !state.sala) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Entrando na sala...</p>
        </div>
      </div>
    );
  }

  // Renderizar baseado no estado do jogo
  if (state.sala.estado === 'aguardando') {
    return <SalaEspera codigo={codigo} />;
  }

  if (state.sala.estado === 'fim_jogo') {
    return <TelaFimJogo />;
  }

  return <JogoAtivo />;
}

export default function SalaPage() {
  return (
    <GameProvider>
      <SalaContent />
    </GameProvider>
  );
}
