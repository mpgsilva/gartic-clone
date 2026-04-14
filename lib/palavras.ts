import type { Palavra } from './game-types';

// ==========================================
// BANCO DE PALAVRAS EM PORTUGUES
// ==========================================

export const palavrasFaceis: Palavra[] = [
  // Animais
  { texto: 'cachorro', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'gato', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'peixe', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'passaro', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'cobra', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'leao', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'elefante', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'macaco', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'sapo', categoria: 'animal', dificuldade: 'facil' },
  { texto: 'porco', categoria: 'animal', dificuldade: 'facil' },
  
  // Objetos
  { texto: 'casa', categoria: 'construcao', dificuldade: 'facil' },
  { texto: 'carro', categoria: 'veiculo', dificuldade: 'facil' },
  { texto: 'bola', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'mesa', categoria: 'movel', dificuldade: 'facil' },
  { texto: 'cadeira', categoria: 'movel', dificuldade: 'facil' },
  { texto: 'telefone', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'livro', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'cama', categoria: 'movel', dificuldade: 'facil' },
  { texto: 'porta', categoria: 'construcao', dificuldade: 'facil' },
  { texto: 'janela', categoria: 'construcao', dificuldade: 'facil' },
  
  // Natureza
  { texto: 'sol', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'lua', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'estrela', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'arvore', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'flor', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'nuvem', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'chuva', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'montanha', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'rio', categoria: 'natureza', dificuldade: 'facil' },
  { texto: 'praia', categoria: 'lugar', dificuldade: 'facil' },
  
  // Comida
  { texto: 'pizza', categoria: 'comida', dificuldade: 'facil' },
  { texto: 'banana', categoria: 'fruta', dificuldade: 'facil' },
  { texto: 'maca', categoria: 'fruta', dificuldade: 'facil' },
  { texto: 'bolo', categoria: 'comida', dificuldade: 'facil' },
  { texto: 'sorvete', categoria: 'comida', dificuldade: 'facil' },
  { texto: 'pao', categoria: 'comida', dificuldade: 'facil' },
  { texto: 'ovo', categoria: 'comida', dificuldade: 'facil' },
  { texto: 'queijo', categoria: 'comida', dificuldade: 'facil' },
  
  // Corpo
  { texto: 'olho', categoria: 'corpo', dificuldade: 'facil' },
  { texto: 'mao', categoria: 'corpo', dificuldade: 'facil' },
  { texto: 'pe', categoria: 'corpo', dificuldade: 'facil' },
  { texto: 'coracao', categoria: 'corpo', dificuldade: 'facil' },
  { texto: 'boca', categoria: 'corpo', dificuldade: 'facil' },
  
  // Outros
  { texto: 'relogio', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'chave', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'oculos', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'guarda-chuva', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'escada', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'espelho', categoria: 'objeto', dificuldade: 'facil' },
  { texto: 'lapis', categoria: 'objeto', dificuldade: 'facil' },
];

export const palavrasMedias: Palavra[] = [
  // Animais
  { texto: 'tartaruga', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'girafa', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'pinguim', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'tubarao', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'borboleta', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'coruja', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'polvo', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'camelo', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'crocodilo', categoria: 'animal', dificuldade: 'medio' },
  { texto: 'papagaio', categoria: 'animal', dificuldade: 'medio' },
  
  // Profissoes
  { texto: 'medico', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'bombeiro', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'policial', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'professor', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'astronauta', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'piloto', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'cozinheiro', categoria: 'profissao', dificuldade: 'medio' },
  { texto: 'dentista', categoria: 'profissao', dificuldade: 'medio' },
  
  // Instrumentos
  { texto: 'guitarra', categoria: 'instrumento', dificuldade: 'medio' },
  { texto: 'piano', categoria: 'instrumento', dificuldade: 'medio' },
  { texto: 'bateria', categoria: 'instrumento', dificuldade: 'medio' },
  { texto: 'violino', categoria: 'instrumento', dificuldade: 'medio' },
  { texto: 'flauta', categoria: 'instrumento', dificuldade: 'medio' },
  { texto: 'trompete', categoria: 'instrumento', dificuldade: 'medio' },
  
  // Esportes
  { texto: 'futebol', categoria: 'esporte', dificuldade: 'medio' },
  { texto: 'basquete', categoria: 'esporte', dificuldade: 'medio' },
  { texto: 'natacao', categoria: 'esporte', dificuldade: 'medio' },
  { texto: 'tenis', categoria: 'esporte', dificuldade: 'medio' },
  { texto: 'surfe', categoria: 'esporte', dificuldade: 'medio' },
  { texto: 'skate', categoria: 'esporte', dificuldade: 'medio' },
  { texto: 'boxe', categoria: 'esporte', dificuldade: 'medio' },
  
  // Veiculos
  { texto: 'helicoptero', categoria: 'veiculo', dificuldade: 'medio' },
  { texto: 'submarino', categoria: 'veiculo', dificuldade: 'medio' },
  { texto: 'motocicleta', categoria: 'veiculo', dificuldade: 'medio' },
  { texto: 'trator', categoria: 'veiculo', dificuldade: 'medio' },
  { texto: 'foguete', categoria: 'veiculo', dificuldade: 'medio' },
  
  // Lugares
  { texto: 'castelo', categoria: 'lugar', dificuldade: 'medio' },
  { texto: 'piramide', categoria: 'lugar', dificuldade: 'medio' },
  { texto: 'igreja', categoria: 'lugar', dificuldade: 'medio' },
  { texto: 'biblioteca', categoria: 'lugar', dificuldade: 'medio' },
  { texto: 'hospital', categoria: 'lugar', dificuldade: 'medio' },
  { texto: 'estadio', categoria: 'lugar', dificuldade: 'medio' },
  
  // Objetos
  { texto: 'televisao', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'computador', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'geladeira', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'ventilador', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'microfone', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'camera', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'telescopio', categoria: 'objeto', dificuldade: 'medio' },
  { texto: 'bicicleta', categoria: 'objeto', dificuldade: 'medio' },
];

export const palavrasDificeis: Palavra[] = [
  // Animais exoticos
  { texto: 'ornitorrinco', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'canguru', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'rinoceronte', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'hipopotamo', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'flamingo', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'camaleao', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'escorpiao', categoria: 'animal', dificuldade: 'dificil' },
  { texto: 'morcego', categoria: 'animal', dificuldade: 'dificil' },
  
  // Conceitos
  { texto: 'gravidade', categoria: 'conceito', dificuldade: 'dificil' },
  { texto: 'liberdade', categoria: 'conceito', dificuldade: 'dificil' },
  { texto: 'democracia', categoria: 'conceito', dificuldade: 'dificil' },
  { texto: 'imaginacao', categoria: 'conceito', dificuldade: 'dificil' },
  { texto: 'saudade', categoria: 'conceito', dificuldade: 'dificil' },
  { texto: 'esperanca', categoria: 'conceito', dificuldade: 'dificil' },
  
  // Objetos complexos
  { texto: 'estetoscopio', categoria: 'objeto', dificuldade: 'dificil' },
  { texto: 'paraquedas', categoria: 'objeto', dificuldade: 'dificil' },
  { texto: 'catapulta', categoria: 'objeto', dificuldade: 'dificil' },
  { texto: 'ampulheta', categoria: 'objeto', dificuldade: 'dificil' },
  { texto: 'bumerangue', categoria: 'objeto', dificuldade: 'dificil' },
  { texto: 'caleidoscopio', categoria: 'objeto', dificuldade: 'dificil' },
  
  // Lugares
  { texto: 'laboratorio', categoria: 'lugar', dificuldade: 'dificil' },
  { texto: 'observatorio', categoria: 'lugar', dificuldade: 'dificil' },
  { texto: 'aquario', categoria: 'lugar', dificuldade: 'dificil' },
  { texto: 'planetario', categoria: 'lugar', dificuldade: 'dificil' },
  
  // Profissoes
  { texto: 'arqueologo', categoria: 'profissao', dificuldade: 'dificil' },
  { texto: 'veterinario', categoria: 'profissao', dificuldade: 'dificil' },
  { texto: 'arqueologia', categoria: 'profissao', dificuldade: 'dificil' },
  
  // Fenomenos
  { texto: 'arco-iris', categoria: 'natureza', dificuldade: 'dificil' },
  { texto: 'vulcao', categoria: 'natureza', dificuldade: 'dificil' },
  { texto: 'terremoto', categoria: 'natureza', dificuldade: 'dificil' },
  { texto: 'tornado', categoria: 'natureza', dificuldade: 'dificil' },
  { texto: 'avalanche', categoria: 'natureza', dificuldade: 'dificil' },
  { texto: 'eclipse', categoria: 'natureza', dificuldade: 'dificil' },
  { texto: 'aurora boreal', categoria: 'natureza', dificuldade: 'dificil' },
  
  // Mitologia
  { texto: 'unicornio', categoria: 'mitologia', dificuldade: 'dificil' },
  { texto: 'dragao', categoria: 'mitologia', dificuldade: 'dificil' },
  { texto: 'sereia', categoria: 'mitologia', dificuldade: 'dificil' },
  { texto: 'centauro', categoria: 'mitologia', dificuldade: 'dificil' },
  { texto: 'fenix', categoria: 'mitologia', dificuldade: 'dificil' },
  
  // Acoes/Verbos
  { texto: 'equilibrio', categoria: 'acao', dificuldade: 'dificil' },
  { texto: 'mergulho', categoria: 'acao', dificuldade: 'dificil' },
  { texto: 'meditacao', categoria: 'acao', dificuldade: 'dificil' },
  { texto: 'malabarismo', categoria: 'acao', dificuldade: 'dificil' },
];

// Todas as palavras combinadas
export const todasPalavras: Palavra[] = [
  ...palavrasFaceis,
  ...palavrasMedias,
  ...palavrasDificeis,
];

// Funcao para sortear palavras
export function sortearPalavras(
  quantidade: number,
  dificuldade: 'facil' | 'medio' | 'dificil' | 'misto'
): Palavra[] {
  let pool: Palavra[];
  
  switch (dificuldade) {
    case 'facil':
      pool = palavrasFaceis;
      break;
    case 'medio':
      pool = palavrasMedias;
      break;
    case 'dificil':
      pool = palavrasDificeis;
      break;
    case 'misto':
    default:
      pool = todasPalavras;
      break;
  }
  
  // Embaralhar e pegar as primeiras
  const embaralhadas = [...pool].sort(() => Math.random() - 0.5);
  return embaralhadas.slice(0, quantidade);
}
