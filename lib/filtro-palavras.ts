// ==========================================
// FILTRO DE PALAVRAS OFENSIVAS
// ==========================================

// Lista de palavras ofensivas (censuradas parcialmente para o codigo)
const palavrasOfensivas = [
  'idiota',
  'burro',
  'imbecil',
  'otario',
  'trouxa',
  'babaca',
  'merd',
  'porra',
  'caralh',
  'cacet',
  'put',
  'viado',
  'bosta',
  'fdp',
  'pqp',
  'vsf',
  'lixo',
  'nojo',
  'feio',
];

// Normalizar texto para comparacao
function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// Verificar se contem palavra ofensiva
export function contemPalavraOfensiva(texto: string): boolean {
  const textoNormalizado = normalizar(texto);
  
  return palavrasOfensivas.some(palavra => {
    const palavraNormalizada = normalizar(palavra);
    return textoNormalizado.includes(palavraNormalizada);
  });
}

// Censurar palavras ofensivas
export function censurarTexto(texto: string): string {
  let resultado = texto;
  
  palavrasOfensivas.forEach(palavra => {
    const regex = new RegExp(palavra, 'gi');
    resultado = resultado.replace(regex, '*'.repeat(palavra.length));
  });
  
  return resultado;
}

// Rate limiting simples
const ultimasMensagens = new Map<string, number[]>();
const LIMITE_MENSAGENS = 3;
const JANELA_TEMPO = 3000; // 3 segundos

export function verificarRateLimite(jogadorId: string): boolean {
  const agora = Date.now();
  const mensagens = ultimasMensagens.get(jogadorId) || [];
  
  // Filtrar mensagens dentro da janela de tempo
  const mensagensRecentes = mensagens.filter(t => agora - t < JANELA_TEMPO);
  
  if (mensagensRecentes.length >= LIMITE_MENSAGENS) {
    return false; // Bloqueado
  }
  
  // Adicionar nova mensagem
  mensagensRecentes.push(agora);
  ultimasMensagens.set(jogadorId, mensagensRecentes);
  
  return true; // Permitido
}

// Limpar cache de rate limit periodicamente
export function limparCacheRateLimite(): void {
  ultimasMensagens.clear();
}
