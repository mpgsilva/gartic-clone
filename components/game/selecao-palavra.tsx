'use client';

import { useGame } from '@/lib/game-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Palavra } from '@/lib/game-types';
import { Pencil, Sparkles } from 'lucide-react';

interface SelecaoPalavraProps {
  opcoes: Palavra[];
}

export function SelecaoPalavra({ opcoes }: SelecaoPalavraProps) {
  const { escolherPalavra } = useGame();

  const getDificuldadeVariant = (dificuldade: string) => {
    switch (dificuldade) {
      case 'facil': return 'bg-accent text-accent-foreground';
      case 'medio': return 'bg-chart-4 text-chart-4-foreground';
      case 'dificil': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl border-2">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Pencil className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Sua Vez de Desenhar!</CardTitle>
          <CardDescription>
            Escolha uma palavra para desenhar
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {opcoes.map((palavra, index) => (
            <Button
              key={index}
              variant="outline"
              className="w-full h-auto py-4 flex flex-col items-start gap-2 hover:border-primary hover:bg-primary/5"
              onClick={() => escolherPalavra(palavra)}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-lg font-bold capitalize">{palavra.texto}</span>
                <Badge className={getDificuldadeVariant(palavra.dificuldade)}>
                  {palavra.dificuldade}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="w-3 h-3" />
                Categoria: {palavra.categoria}
              </div>
            </Button>
          ))}
          
          <p className="text-xs text-center text-muted-foreground pt-2">
            Palavras mais dificeis dao mais pontos!
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
