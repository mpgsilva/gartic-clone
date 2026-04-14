'use client';

import { useGame } from '@/lib/game-context';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Crown, Pencil, Check, Trophy } from 'lucide-react';

export function RankingJogadores() {
  const { state } = useGame();
  
  const sala = state.sala;
  const jogadorAtual = state.jogadorAtual;
  const rodada = sala?.rodadaAtual;
  
  if (!sala) return null;

  // Ordenar jogadores por pontos
  const jogadoresOrdenados = [...sala.jogadores].sort((a, b) => b.pontos - a.pontos);

  return (
    <div className="flex flex-col h-full border rounded-xl bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
        <Trophy className="w-4 h-4 text-muted-foreground" />
        <span className="font-medium text-sm">Ranking</span>
      </div>

      {/* Lista de Jogadores */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {jogadoresOrdenados.map((jogador, index) => {
            const ehDesenhista = rodada?.desenhistaId === jogador.id;
            const acertou = jogador.acertouRodada;
            const ehVoce = jogador.id === jogadorAtual?.id;
            
            return (
              <div
                key={jogador.id}
                className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                  ehVoce
                    ? 'bg-primary/10 border border-primary/20'
                    : 'hover:bg-muted/50'
                }`}
              >
                {/* Posicao */}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  index === 0 ? 'bg-chart-4 text-chart-4-foreground' :
                  index === 1 ? 'bg-muted-foreground/30 text-foreground' :
                  index === 2 ? 'bg-chart-3/30 text-chart-3' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {index + 1}
                </div>

                {/* Avatar */}
                <span className="text-xl">{jogador.avatar}</span>

                {/* Nome e Status */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className={`font-medium text-sm truncate ${
                      ehDesenhista ? 'text-primary' : ''
                    }`}>
                      {jogador.nome}
                    </span>
                    {ehVoce && (
                      <span className="text-xs text-muted-foreground">(voce)</span>
                    )}
                  </div>
                  
                  {/* Badges */}
                  <div className="flex gap-1 mt-0.5">
                    {ehDesenhista && (
                      <Badge variant="secondary" className="text-xs py-0 h-5 gap-0.5">
                        <Pencil className="w-3 h-3" />
                        Desenhando
                      </Badge>
                    )}
                    {acertou && !ehDesenhista && (
                      <Badge className="text-xs py-0 h-5 gap-0.5 bg-accent text-accent-foreground">
                        <Check className="w-3 h-3" />
                        Acertou
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Pontos */}
                <div className="text-right">
                  <span className="font-bold text-sm">{jogador.pontos}</span>
                  <span className="text-xs text-muted-foreground ml-0.5">pts</span>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
