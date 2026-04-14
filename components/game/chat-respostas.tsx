'use client';

import { useState, useRef, useEffect } from 'react';
import { useGame } from '@/lib/game-context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, MessageCircle } from 'lucide-react';

interface ChatRespostasProps {
  podeEnviar: boolean;
  placeholder?: string;
}

export function ChatRespostas({ podeEnviar, placeholder }: ChatRespostasProps) {
  const { state, enviarMensagem, limparErro } = useGame();
  const [mensagem, setMensagem] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const sala = state.sala;
  const jogadorAtual = state.jogadorAtual;
  const mensagens = sala?.mensagens || [];

  // Auto scroll para a ultima mensagem
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [mensagens.length]);

  // Limpar erro apos 3 segundos
  useEffect(() => {
    if (state.erro) {
      const timer = setTimeout(limparErro, 3000);
      return () => clearTimeout(timer);
    }
  }, [state.erro, limparErro]);

  const handleEnviar = () => {
    if (!mensagem.trim() || !podeEnviar) return;
    
    enviarMensagem(mensagem);
    setMensagem('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col border rounded-xl bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
        <MessageCircle className="w-4 h-4 text-muted-foreground" />
        <span className="font-medium text-sm">Chat e Respostas</span>
      </div>

      {/* Mensagens */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="space-y-2 pr-1">
          {mensagens.map((msg) => (
            <div
              key={msg.id}
              className={`text-sm rounded-lg px-3 py-2 ${
                msg.tipo === 'sistema'
                  ? 'bg-muted/50 text-muted-foreground text-center italic'
                  : msg.tipo === 'acerto'
                  ? 'bg-accent/20 text-accent-foreground border border-accent/30'
                  : msg.tipo === 'quase'
                  ? 'bg-chart-4/20 text-chart-4-foreground border border-chart-4/30'
                  : msg.jogadorId === jogadorAtual?.id
                  ? 'bg-primary/10 text-foreground'
                  : 'bg-muted/30 text-foreground'
              }`}
            >
              {msg.tipo !== 'sistema' && (
                <span className={`font-medium ${
                  msg.tipo === 'acerto' ? 'text-accent' : 
                  msg.tipo === 'quase' ? 'text-chart-4' : 
                  'text-primary'
                }`}>
                  {msg.jogadorNome}:{' '}
                </span>
              )}
              <span>{msg.texto}</span>
              {msg.tipo === 'quase' && (
                <span className="ml-2 text-xs opacity-70">Esta perto!</span>
              )}
            </div>
          ))}
          
          {mensagens.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-4">
              Nenhuma mensagem ainda...
            </p>
          )}
        </div>
      </div>

      {/* Erro */}
      {state.erro && (
        <div className="px-3 py-2 bg-destructive/10 text-destructive text-sm text-center">
          {state.erro}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t bg-muted/20">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={podeEnviar ? (placeholder ?? 'Digite sua resposta...') : 'Aguardando a proxima rodada...'}
            disabled={!podeEnviar}
            maxLength={50}
            className="flex-1"
          />
          <Button
            size="icon"
            onClick={handleEnviar}
            disabled={!podeEnviar || !mensagem.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
