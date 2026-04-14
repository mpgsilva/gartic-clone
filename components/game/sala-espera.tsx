'use client';

import { useGame } from '@/lib/game-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, Users, Clock, Hash, Play, LogOut, Crown, Check, Bot, X } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface SalaEsperaProps {
  codigo: string;
}

export function SalaEspera({ codigo }: SalaEsperaProps) {
  const router = useRouter();
  const { state, iniciarJogo, sairSala, adicionarBot, removerBot } = useGame();
  const [copiado, setCopiado] = useState(false);
  
  const sala = state.sala!;
  const jogadorAtual = state.jogadorAtual;
  const isHost = jogadorAtual?.id === sala.hostId;
  const podeIniciar = sala.jogadores.length >= 2;

  const handleCopiarCodigo = async () => {
    await navigator.clipboard.writeText(codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const handleSair = async () => {
    await sairSala();
    router.push('/');
  };

  const handleIniciar = async () => {
    if (podeIniciar) {
      await iniciarJogo();
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-lg shadow-xl border-2">
        <CardHeader className="text-center border-b">
          <CardTitle className="text-2xl">Sala de Espera</CardTitle>
          
          {/* Codigo da Sala */}
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Codigo da Sala</p>
            <div className="flex items-center justify-center gap-2">
              <code className="text-3xl font-bold font-mono tracking-widest text-primary">
                {codigo}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopiarCodigo}
                className="shrink-0"
              >
                {copiado ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Compartilhe este codigo com seus amigos!
            </p>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          {/* Configuracoes da Sala */}
          <div className="flex flex-wrap gap-2 justify-center mb-6">
            <Badge variant="secondary" className="gap-1">
              <Users className="w-3 h-3" />
              {sala.jogadores.length}/{sala.configuracao.maxJogadores}
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Hash className="w-3 h-3" />
              {sala.configuracao.numeroRodadas} rodadas
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Clock className="w-3 h-3" />
              {sala.configuracao.tempoPorRodada}s
            </Badge>
            <Badge variant="secondary" className="capitalize">
              {sala.configuracao.dificuldade}
            </Badge>
          </div>

          {/* Lista de Jogadores */}
          <div className="space-y-2 mb-6">
            <h3 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              Jogadores ({sala.jogadores.length})
            </h3>
            <div className="grid gap-2">
              {sala.jogadores.map((jogador) => (
                <div
                  key={jogador.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    jogador.id === jogadorAtual?.id
                      ? 'bg-primary/10 border-primary'
                      : 'bg-muted/50'
                  }`}
                >
                  <span className="text-2xl">{jogador.avatar}</span>
                  <span className="font-medium flex-1">{jogador.nome}</span>
                  {jogador.id === sala.hostId && (
                    <Badge className="gap-1 bg-chart-4 text-chart-4-foreground">
                      <Crown className="w-3 h-3" />
                      Host
                    </Badge>
                  )}
                  {jogador.id === jogadorAtual?.id && (
                    <span className="text-xs text-muted-foreground">(voce)</span>
                  )}
                  {isHost && jogador.nome.startsWith('Bot ') && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => removerBot(jogador.id)}
                      title="Remover bot"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Mensagem de Espera e Botao para adicionar Bot */}
          {!podeIniciar && (
            <div className="text-center p-4 rounded-lg bg-muted/50 mb-4">
              <p className="text-sm text-muted-foreground">
                Aguardando mais jogadores...
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Minimo de 2 jogadores para comecar
              </p>
              {isHost && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={adicionarBot}
                  className="mt-3 gap-2"
                >
                  <Bot className="w-4 h-4" />
                  Adicionar Bot (Teste)
                </Button>
              )}
            </div>
          )}
          
          {/* Botao para adicionar mais bots mesmo com jogadores suficientes */}
          {podeIniciar && isHost && sala.jogadores.length < sala.configuracao.maxJogadores && (
            <div className="mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={adicionarBot}
                className="w-full gap-2"
              >
                <Bot className="w-4 h-4" />
                Adicionar Bot
              </Button>
            </div>
          )}

          {/* Botoes de Acao */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSair}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
            
            {isHost ? (
              <Button
                className="flex-1 gap-2"
                onClick={handleIniciar}
                disabled={!podeIniciar}
              >
                <Play className="w-4 h-4" />
                Iniciar Jogo
              </Button>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
                Aguardando o host iniciar...
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dica */}
      <p className="mt-4 text-sm text-muted-foreground text-center max-w-md">
        Dica: Adicione bots para testar o jogo sozinho ou convide amigos com o codigo acima!
      </p>
    </main>
  );
}
