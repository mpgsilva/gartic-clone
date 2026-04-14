'use client';

import { useGame } from '@/lib/game-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Medal, Award, Home, RotateCcw } from 'lucide-react';

export function TelaFimJogo() {
  const router = useRouter();
  const { state, sairSala } = useGame();
  
  const sala = state.sala;
  
  if (!sala) return null;
  
  // Ordenar jogadores por pontuacao
  const ranking = [...sala.jogadores].sort((a, b) => b.pontos - a.pontos);
  
  const handleNovoJogo = () => {
    // Recarregar a pagina para novo jogo
    window.location.reload();
  };
  
  const handleVoltar = async () => {
    await sairSala();
    router.push('/');
  };

  const getPosicaoIcon = (posicao: number) => {
    switch (posicao) {
      case 0: return <Trophy className="w-8 h-8 text-chart-4" />;
      case 1: return <Medal className="w-7 h-7 text-muted-foreground" />;
      case 2: return <Award className="w-6 h-6 text-chart-3" />;
      default: return null;
    }
  };

  const getPosicaoStyle = (posicao: number) => {
    switch (posicao) {
      case 0: return 'bg-chart-4/20 border-chart-4 ring-2 ring-chart-4/30';
      case 1: return 'bg-muted/50 border-muted-foreground/30';
      case 2: return 'bg-chart-3/10 border-chart-3/30';
      default: return 'bg-card';
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl border-2">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">
            <Trophy className="w-20 h-20 text-chart-4 mx-auto" />
          </div>
          <CardTitle className="text-3xl">Fim de Jogo!</CardTitle>
          <p className="text-muted-foreground mt-2">
            Confira o ranking final
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Ranking */}
          <div className="space-y-2">
            {ranking.map((jogador, index) => (
              <div
                key={jogador.id}
                className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${getPosicaoStyle(index)}`}
              >
                {/* Posicao */}
                <div className="w-10 flex justify-center">
                  {getPosicaoIcon(index) || (
                    <span className="text-lg font-bold text-muted-foreground">
                      {index + 1}
                    </span>
                  )}
                </div>
                
                {/* Avatar */}
                <span className="text-3xl">{jogador.avatar}</span>
                
                {/* Nome */}
                <div className="flex-1">
                  <span className={`font-bold ${index === 0 ? 'text-lg' : ''}`}>
                    {jogador.nome}
                  </span>
                  {jogador.id === state.jogadorAtual?.id && (
                    <span className="text-xs text-muted-foreground ml-2">(voce)</span>
                  )}
                </div>
                
                {/* Pontos */}
                <div className="text-right">
                  <span className={`font-bold ${
                    index === 0 ? 'text-2xl text-chart-4' :
                    index === 1 ? 'text-xl' :
                    index === 2 ? 'text-lg text-chart-3' :
                    ''
                  }`}>
                    {jogador.pontos}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">pts</span>
                </div>
              </div>
            ))}
          </div>

          {/* Botoes */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={handleVoltar}
              className="flex-1 gap-2"
            >
              <Home className="w-4 h-4" />
              Inicio
            </Button>
            <Button
              onClick={handleNovoJogo}
              className="flex-1 gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Jogar Novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
