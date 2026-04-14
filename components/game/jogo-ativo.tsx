'use client';

import { useGame } from '@/lib/game-context';
import { CanvasDesenho } from './canvas-desenho';
import { ChatRespostas } from './chat-respostas';
import { RankingJogadores } from './ranking-jogadores';
import { TimerRodada } from './timer-rodada';
import { SelecaoPalavra } from './selecao-palavra';
import { PalavraOculta } from './palavra-oculta';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Lightbulb, Hash } from 'lucide-react';

export function JogoAtivo() {
  const { state, denunciar, liberarDica, proximaRodada } = useGame();
  
  const sala = state.sala!;
  const jogadorAtual = state.jogadorAtual;
  const rodada = sala.rodadaAtual;
  
  const ehDesenhista = jogadorAtual?.id === rodada?.desenhistaId;
  const ehHost = jogadorAtual?.id === sala.hostId;
  const jaAcertou = jogadorAtual?.acertouRodada || false;
  const jaDenunciou = rodada?.denuncias.includes(jogadorAtual?.id || '') || false;
  const podeUsarChat = Boolean(jogadorAtual && !ehDesenhista);

  const desenhista = sala.jogadores.find((j) => j.id === rodada?.desenhistaId);

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            {/* Timer */}
            <TimerRodada />
            
            {/* Info da Rodada */}
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Hash className="w-3 h-3" />
                Rodada {rodada?.numero}/{sala.configuracao.numeroRodadas}
              </Badge>
            </div>
          </div>
          
          {/* Palavra */}
          <PalavraOculta ehDesenhista={ehDesenhista} />
        </header>

        {/* Layout Principal */}
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          {/* Coluna Principal */}
          <div className="space-y-4">
            {sala.estado === 'escolhendo_palavra' ? (
              ehDesenhista && rodada?.opcoesPalavras ? (
                <SelecaoPalavra opcoes={rodada.opcoesPalavras} />
              ) : (
                <div className="min-h-[420px] flex items-center justify-center rounded-xl border bg-card p-6 text-center">
                  <div>
                    <div className="text-6xl mb-4">{desenhista?.avatar}</div>
                    <h2 className="text-xl font-bold mb-2">{desenhista?.nome} esta escolhendo uma palavra...</h2>
                    <p className="text-muted-foreground">Voce ja pode usar o chat enquanto aguarda.</p>
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mt-6" />
                  </div>
                </div>
              )
            ) : sala.estado === 'fim_rodada' ? (
              <div className="min-h-[420px] flex items-center justify-center rounded-xl border bg-card p-6">
                <div className="text-center max-w-md">
                  <h2 className="text-2xl font-bold mb-2">Fim da Rodada!</h2>
                  <p className="text-xl text-primary font-medium mb-4">
                    A palavra era: <span className="font-bold">{rodada?.palavra.texto}</span>
                  </p>

                  <div className="bg-background border rounded-xl p-4 mb-6">
                    <h3 className="font-medium mb-3">Quem acertou:</h3>
                    {rodada && rodada.ordemAcertos.length > 0 ? (
                      <div className="space-y-2">
                        {rodada.ordemAcertos.map((jogadorId, index) => {
                          const jogador = sala.jogadores.find((j) => j.id === jogadorId);
                          return (
                            <div key={jogadorId} className="flex items-center gap-2 justify-center">
                              <span className="font-bold text-primary">{index + 1}.</span>
                              <span>{jogador?.avatar}</span>
                              <span>{jogador?.nome}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Ninguem acertou desta vez</p>
                    )}
                  </div>

                  {ehHost ? (
                    <Button onClick={proximaRodada} size="lg" className="gap-2">
                      <Hash className="w-5 h-5" />
                      Proxima Rodada
                    </Button>
                  ) : (
                    <p className="text-muted-foreground">Aguardando o host iniciar a proxima rodada...</p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <CanvasDesenho podeDesenhar={ehDesenhista && sala.estado === 'desenhando'} />

                {sala.estado === 'desenhando' && (
                  <div className="flex flex-wrap gap-2">
                    {ehDesenhista ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={liberarDica}
                        disabled={(rodada?.dicasUsadas || 0) >= 3}
                        className="gap-1"
                      >
                        <Lightbulb className="w-4 h-4" />
                        Dar Dica ({rodada?.dicasUsadas || 0}/3)
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={denunciar}
                        disabled={jaDenunciou || jaAcertou}
                        className="gap-1"
                      >
                        <AlertTriangle className="w-4 h-4" />
                        Denunciar ({rodada?.denuncias.length || 0}/5)
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="grid min-h-0 gap-4 md:grid-cols-2 lg:grid-cols-1 lg:h-[calc(100vh-8rem)]">
            <div className="min-h-[220px] lg:min-h-0 lg:flex-1">
              <RankingJogadores />
            </div>
            
            <div className="min-h-[320px] lg:min-h-0 lg:flex-1">
              <ChatRespostas
                podeEnviar={podeUsarChat}
                placeholder={
                  ehDesenhista
                    ? 'Voce esta desenhando...'
                    : sala.estado === 'desenhando'
                    ? 'Digite seu palpite aqui...'
                    : sala.estado === 'escolhendo_palavra'
                    ? 'Converse enquanto a palavra e escolhida...'
                    : 'Converse enquanto aguarda a proxima rodada...'
                }
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
