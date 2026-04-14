'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { useGame } from '@/lib/game-context';
import { CORES_DISPONIVEIS, TAMANHOS_PINCEL, type Traco } from '@/lib/game-types';
import { Button } from '@/components/ui/button';
import { Eraser, Trash2, Pencil } from 'lucide-react';

interface CanvasDesenhoProps {
  podeDesenhar: boolean;
}

const DESENHO_SYNC_INTERVAL_MS = 80;

export function CanvasDesenho({ podeDesenhar }: CanvasDesenhoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { state, atualizarDesenho } = useGame();

  const [ferramenta, setFerramenta] = useState<'pincel' | 'borracha'>('pincel');
  const [cor, setCor] = useState(CORES_DISPONIVEIS[0]);
  const [tamanho, setTamanho] = useState(TAMANHOS_PINCEL[1]);
  const [desenhando, setDesenhando] = useState(false);
  const [tracoAtual, setTracoAtual] = useState<{ x: number; y: number }[]>([]);
  const [tracosLocais, setTracosLocais] = useState<Traco[]>([]);

  const tracoAtualRef = useRef<{ x: number; y: number }[]>([]);
  const tracosLocaisRef = useRef<Traco[]>([]);
  const ultimoSyncRef = useRef(0);

  const historicoServidor = state.sala?.historicoDesenho ?? [];

  const obterCoordenadas = useCallback((e: MouseEvent | TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX: number;
    let clientY: number;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const desenharTraco = useCallback((ctx: CanvasRenderingContext2D, traco: Traco) => {
    if (traco.pontos.length < 2) return;

    ctx.beginPath();
    ctx.strokeStyle = traco.ferramenta === 'borracha' ? '#FFFFFF' : traco.cor;
    ctx.lineWidth = traco.tamanho;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(traco.pontos[0].x, traco.pontos[0].y);

    for (let i = 1; i < traco.pontos.length; i++) {
      ctx.lineTo(traco.pontos[i].x, traco.pontos[i].y);
    }

    ctx.stroke();
  }, []);

  const redesenhar = useCallback(
    (tracosBase: Traco[], tracoEmAndamento?: Traco | null) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      tracosBase.forEach((traco) => desenharTraco(ctx, traco));

      if (tracoEmAndamento) {
        desenharTraco(ctx, tracoEmAndamento);
      }
    },
    [desenharTraco],
  );

  const sincronizarParcial = useCallback(
    (pontos: { x: number; y: number }[]) => {
      const agora = Date.now();
      if (agora - ultimoSyncRef.current < DESENHO_SYNC_INTERVAL_MS) return;
      ultimoSyncRef.current = agora;

      const tracoParcial: Traco = {
        pontos,
        cor,
        tamanho,
        ferramenta,
      };

      void atualizarDesenho([...tracosLocaisRef.current, tracoParcial]);
    },
    [atualizarDesenho, cor, ferramenta, tamanho],
  );

  const iniciarDesenho = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!podeDesenhar) return;
      e.preventDefault();

      const coords = obterCoordenadas(e);
      if (!coords) return;

      tracoAtualRef.current = [coords];
      setTracoAtual([coords]);
      setDesenhando(true);
    },
    [obterCoordenadas, podeDesenhar],
  );

  const continuarDesenho = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!desenhando || !podeDesenhar) return;
      e.preventDefault();

      const coords = obterCoordenadas(e);
      if (!coords) return;

      const novosPontos = [...tracoAtualRef.current, coords];
      tracoAtualRef.current = novosPontos;
      setTracoAtual(novosPontos);

      redesenhar(tracosLocaisRef.current, {
        pontos: novosPontos,
        cor,
        tamanho,
        ferramenta,
      });

      sincronizarParcial(novosPontos);
    },
    [cor, desenhando, ferramenta, obterCoordenadas, podeDesenhar, redesenhar, sincronizarParcial, tamanho],
  );

  const finalizarDesenho = useCallback(() => {
    if (!desenhando || tracoAtualRef.current.length === 0) {
      setDesenhando(false);
      return;
    }

    const novoTraco: Traco = {
      pontos: tracoAtualRef.current,
      cor,
      tamanho,
      ferramenta,
    };

    const novosTracos = [...tracosLocaisRef.current, novoTraco];
    tracosLocaisRef.current = novosTracos;
    setTracosLocais(novosTracos);
    setTracoAtual([]);
    tracoAtualRef.current = [];
    setDesenhando(false);
    void atualizarDesenho(novosTracos);
  }, [atualizarDesenho, cor, desenhando, ferramenta, tamanho]);

  const limparCanvas = useCallback(() => {
    tracosLocaisRef.current = [];
    tracoAtualRef.current = [];
    setTracosLocais([]);
    setTracoAtual([]);
    redesenhar([]);
    void atualizarDesenho([]);
  }, [atualizarDesenho, redesenhar]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('mousedown', iniciarDesenho);
    canvas.addEventListener('mousemove', continuarDesenho);
    canvas.addEventListener('mouseup', finalizarDesenho);
    canvas.addEventListener('mouseleave', finalizarDesenho);
    canvas.addEventListener('touchstart', iniciarDesenho, { passive: false });
    canvas.addEventListener('touchmove', continuarDesenho, { passive: false });
    canvas.addEventListener('touchend', finalizarDesenho);
    canvas.addEventListener('touchcancel', finalizarDesenho);

    return () => {
      canvas.removeEventListener('mousedown', iniciarDesenho);
      canvas.removeEventListener('mousemove', continuarDesenho);
      canvas.removeEventListener('mouseup', finalizarDesenho);
      canvas.removeEventListener('mouseleave', finalizarDesenho);
      canvas.removeEventListener('touchstart', iniciarDesenho);
      canvas.removeEventListener('touchmove', continuarDesenho);
      canvas.removeEventListener('touchend', finalizarDesenho);
      canvas.removeEventListener('touchcancel', finalizarDesenho);
    };
  }, [continuarDesenho, finalizarDesenho, iniciarDesenho]);

  useEffect(() => {
    if (podeDesenhar && desenhando) return;
    tracosLocaisRef.current = historicoServidor;
    setTracosLocais(historicoServidor);
    redesenhar(historicoServidor);
  }, [desenhando, historicoServidor, podeDesenhar, redesenhar]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative bg-white rounded-xl border-2 border-border shadow-inner overflow-hidden">
        <canvas
          ref={canvasRef}
          width={600}
          height={400}
          className={`w-full h-auto ${podeDesenhar ? 'cursor-crosshair' : 'cursor-not-allowed'}`}
          style={{ touchAction: 'none' }}
        />

        {!podeDesenhar && <div className="absolute inset-0 bg-background/5 pointer-events-none" />}
      </div>

      {podeDesenhar && (
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-muted/50 border">
          <div className="flex flex-wrap gap-1">
            {CORES_DISPONIVEIS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCor(c);
                  setFerramenta('pincel');
                }}
                className={`w-7 h-7 rounded-full border-2 transition-all ${
                  cor === c && ferramenta === 'pincel'
                    ? 'ring-2 ring-primary ring-offset-2 scale-110'
                    : 'border-border hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
          </div>

          <div className="w-px h-8 bg-border" />

          <div className="flex gap-1">
            {TAMANHOS_PINCEL.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTamanho(t)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all ${
                  tamanho === t
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-muted'
                }`}
                title={`Tamanho ${t}`}
              >
                <div className="rounded-full bg-current" style={{ width: t / 2, height: t / 2 }} />
              </button>
            ))}
          </div>

          <div className="w-px h-8 bg-border" />

          <div className="flex gap-1">
            <Button variant={ferramenta === 'pincel' ? 'default' : 'outline'} size="icon" onClick={() => setFerramenta('pincel')} title="Pincel">
              <Pencil className="w-4 h-4" />
            </Button>
            <Button variant={ferramenta === 'borracha' ? 'default' : 'outline'} size="icon" onClick={() => setFerramenta('borracha')} title="Borracha">
              <Eraser className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1" />

          <Button variant="destructive" size="sm" onClick={limparCanvas} className="gap-1">
            <Trash2 className="w-4 h-4" />
            Limpar
          </Button>
        </div>
      )}
    </div>
  );
}
