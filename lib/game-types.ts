// ==========================================
// TIPOS DO JOGO GARTIC
// ==========================================

// Jogador
export interface Jogador {
  id: string;
  nome: string;
  avatar: string;
  pontos: number;
  acertouRodada: boolean;
  estaDigitando: boolean;
  estaConectado: boolean;
  ehEspectador: boolean;
}

// Configuração da Sala
export interface ConfiguracaoSala {
  maxJogadores: number;        // 2-12
  numeroRodadas: number;       // 3-10
  tempoPorRodada: number;      // 60-180 segundos
  dificuldade: 'facil' | 'medio' | 'dificil' | 'misto';
}

// Estado do Jogo
export type EstadoJogo = 'aguardando' | 'escolhendo_palavra' | 'desenhando' | 'fim_rodada' | 'fim_jogo';

// Palavra do banco
export interface Palavra {
  texto: string;
  categoria: string;
  dificuldade: 'facil' | 'medio' | 'dificil';
}

// Rodada
export interface Rodada {
  numero: number;
  desenhistaId: string;
  palavra: Palavra;
  tempoRestante: number;
  tempoTotal: number;
  letrasReveladas: number[];
  dicasUsadas: number;
  denuncias: string[];
  ordemAcertos: string[];
  opcoesPalavras?: Palavra[];
}

// Dados do Desenho (para sincronização)
export interface DadosDesenho {
  tipo: 'inicio' | 'movimento' | 'fim' | 'limpar';
  x?: number;
  y?: number;
  cor?: string;
  tamanho?: number;
  ferramenta?: 'pincel' | 'borracha';
}

// Traço completo (para histórico)
export interface Traco {
  pontos: { x: number; y: number }[];
  cor: string;
  tamanho: number;
  ferramenta: 'pincel' | 'borracha';
}

// Mensagem do Chat
export interface MensagemChat {
  id: string;
  jogadorId: string;
  jogadorNome: string;
  texto: string;
  tipo: 'mensagem' | 'acerto' | 'sistema' | 'quase';
  timestamp: number;
}

// Sala
export interface Sala {
  codigo: string;
  hostId: string;
  jogadores: Jogador[];
  configuracao: ConfiguracaoSala;
  estado: EstadoJogo;
  rodadaAtual: Rodada | null;
  rodadasJogadas: number;
  historicoDesenho: Traco[];
  mensagens: MensagemChat[];
}

// Histórico de Rodada (para exibir no fim)
export interface HistoricoRodada {
  numero: number;
  palavra: string;
  desenhistaNome: string;
  acertos: { jogadorNome: string; pontos: number }[];
}

// Ranking Final
export interface RankingFinal {
  posicao: number;
  jogador: Jogador;
  pontosGanhos: number;
}

// Cores disponíveis para o canvas
export const CORES_DISPONIVEIS = [
  '#000000', // Preto
  '#FFFFFF', // Branco
  '#EF4444', // Vermelho
  '#F97316', // Laranja
  '#EAB308', // Amarelo
  '#22C55E', // Verde
  '#06B6D4', // Ciano
  '#3B82F6', // Azul
  '#8B5CF6', // Roxo
  '#EC4899', // Rosa
  '#78716C', // Cinza
  '#92400E', // Marrom
] as const;

// Tamanhos de pincel
export const TAMANHOS_PINCEL = [4, 12, 24] as const;

// Configurações padrão
export const CONFIG_PADRAO: ConfiguracaoSala = {
  maxJogadores: 8,
  numeroRodadas: 5,
  tempoPorRodada: 90,
  dificuldade: 'misto',
};

// Avatares disponíveis (emojis de animais)
export const AVATARES = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
  '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
] as const;

// Gerar código de sala aleatório
export function gerarCodigoSala(): string {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let codigo = '';
  for (let i = 0; i < 6; i++) {
    codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return codigo;
}

// Gerar ID único
export function gerarId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Calcular pontos para quem acerta
export function calcularPontosAcerto(
  posicaoAcerto: number,
  tempoRestante: number,
  tempoTotal: number,
  dificuldade: 'facil' | 'medio' | 'dificil'
): number {
  // Pontos base por posição
  const pontosBase = [100, 80, 60, 50, 40, 30, 25, 20, 15, 10];
  const base = pontosBase[Math.min(posicaoAcerto, pontosBase.length - 1)];
  
  // Bônus por tempo restante
  const percentualTempo = tempoRestante / tempoTotal;
  const bonusTempo = Math.floor(percentualTempo * 50);
  
  // Multiplicador por dificuldade
  const multiplicadores = { facil: 1, medio: 1.5, dificil: 2 };
  const multiplicador = multiplicadores[dificuldade];
  
  return Math.floor((base + bonusTempo) * multiplicador);
}

// Calcular pontos para o desenhista
export function calcularPontosDesenhista(numAcertos: number): number {
  return numAcertos * 20;
}

// Verificar se a resposta está correta
export function verificarResposta(resposta: string, palavraCorreta: string): 'correta' | 'quase' | 'errada' {
  const respostaNormalizada = resposta.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const palavraNormalizada = palavraCorreta.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  if (respostaNormalizada === palavraNormalizada) {
    return 'correta';
  }
  
  // Verificar se está "quase" (diferença de 1-2 caracteres)
  if (Math.abs(respostaNormalizada.length - palavraNormalizada.length) <= 2) {
    let diferencas = 0;
    const maior = respostaNormalizada.length > palavraNormalizada.length ? respostaNormalizada : palavraNormalizada;
    const menor = respostaNormalizada.length > palavraNormalizada.length ? palavraNormalizada : respostaNormalizada;
    
    for (let i = 0; i < maior.length; i++) {
      if (maior[i] !== menor[i]) {
        diferencas++;
      }
    }
    
    if (diferencas <= 2 && diferencas > 0) {
      return 'quase';
    }
  }
  
  return 'errada';
}

// Gerar palavra oculta com dicas
export function gerarPalavraOculta(palavra: string, letrasReveladas: number[]): string {
  return palavra
    .split('')
    .map((letra, index) => {
      if (letra === ' ') return '  ';
      if (letrasReveladas.includes(index)) return letra.toUpperCase();
      return '_';
    })
    .join(' ');
}
