'use client';

import { useGame } from '@/lib/game-context';
import { gerarPalavraOculta } from '@/lib/game-types';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff } from 'lucide-react';

interface PalavraOcultaProps {
  ehDesenhista: boolean;
}

export function PalavraOculta({ ehDesenhista }: PalavraOcultaProps) {
  const { state } = useGame();
  
  const rodada = state.sala?.rodadaAtual;
  
  if (!rodada) return null;
  
  const palavra = rodada.palavra.texto;
  const letrasReveladas = rodada.letrasReveladas;
  
  // Para o desenhista, mostrar a palavra completa
  if (ehDesenhista) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="gap-1">
          <Eye className="w-3 h-3" />
          Sua palavra
        </Badge>
        <span className="font-mono text-lg font-bold tracking-wider text-primary uppercase">
          {palavra}
        </span>
      </div>
    );
  }
  
  // Para os outros jogadores, mostrar a palavra oculta
  const palavraOculta = gerarPalavraOculta(palavra, letrasReveladas);
  
  return (
    <div className="flex items-center gap-2">
      <Badge variant="secondary" className="gap-1">
        <EyeOff className="w-3 h-3" />
        Adivinhe
      </Badge>
      <span className="font-mono text-lg font-bold tracking-[0.3em]">
        {palavraOculta}
      </span>
      <span className="text-sm text-muted-foreground">
        ({rodada.palavra.categoria})
      </span>
    </div>
  );
}
