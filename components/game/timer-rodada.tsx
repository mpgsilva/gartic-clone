'use client';

import { useGame } from '@/lib/game-context';
import { Clock } from 'lucide-react';

export function TimerRodada() {
  const { state } = useGame();
  
  const rodada = state.sala?.rodadaAtual;
  const tempoRestante = rodada?.tempoRestante || 0;
  const tempoTotal = rodada?.tempoTotal || 90;
  
  const percentual = (tempoRestante / tempoTotal) * 100;
  
  // Cores baseadas no tempo restante
  const corTimer = 
    percentual > 50 ? 'text-accent' :
    percentual > 25 ? 'text-chart-4' :
    'text-destructive';
  
  const corBarra =
    percentual > 50 ? 'bg-accent' :
    percentual > 25 ? 'bg-chart-4' :
    'bg-destructive';

  // Formatar tempo
  const minutos = Math.floor(tempoRestante / 60);
  const segundos = tempoRestante % 60;
  const tempoFormatado = `${minutos}:${segundos.toString().padStart(2, '0')}`;

  return (
    <div className="flex items-center gap-3">
      {/* Icone e Tempo */}
      <div className={`flex items-center gap-2 font-mono text-2xl font-bold ${corTimer}`}>
        <Clock className="w-6 h-6" />
        <span>{tempoFormatado}</span>
      </div>
      
      {/* Barra de Progresso */}
      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ease-linear ${corBarra}`}
          style={{ width: `${percentual}%` }}
        />
      </div>
    </div>
  );
}
