import { COMPASSO } from "./marca";
import narracao from "./narracao.json";

// Cada cena dura um número inteiro de compassos (2 s a 120 BPM); o número vem da narração
// (scripts/gerar-narracao.py). A transição de corte suave de 400 ms é centrada no corte.
export const TRANSICAO = 12;

// Nome da seção no HUD, na ordem das 17 páginas do documento
const TITULOS: Record<string, string> = {
  capa: "Abertura",
  cenario: "Cenário",
  escopo: "Escopo",
  "dupla-regua": "Dupla régua",
  "leitura-diferenca": "Leitura da diferença",
  rejeicao: "Rejeição",
  metodo: "Método de trabalho",
  segmentacao: "Segmentação",
  calendario: "Calendário",
  questionario: "Questionário",
  metodologia: "Metodologia",
  "plano-acao": "Plano de ação",
  "estrategia-entrega": "Estratégia de entrega",
  reeleicao: "Reeleição",
  "inteligencia-continua": "Inteligência contínua",
  "blindagem-juridica": "Blindagem jurídica",
  "proximos-passos": "Próximos passos",
};

export const CENAS = narracao.cenas.map((c) => ({ id: c.id, compassos: c.compassos, titulo: TITULOS[c.id] ?? c.id }));

export const frasesDaCena = (i: number) => narracao.cenas[i].frases;
export const fimDaNarracao = (i: number) => narracao.cenas[i].fimNarracao;

export const duracaoDaSequencia = (i: number) => {
  const meio = TRANSICAO / 2;
  const antes = i === 0 ? 0 : meio;
  const depois = i === CENAS.length - 1 ? 0 : meio;
  return CENAS[i].compassos * COMPASSO + antes + depois;
};

export const inicioDaCena = (i: number) =>
  CENAS.slice(0, i).reduce((s, c) => s + c.compassos * COMPASSO, 0);

// f = 0 é o corte: no quadro local da sequência isso é inicioLocal
export const inicioLocal = (i: number) => (i === 0 ? 0 : TRANSICAO / 2);

export const DURACAO_TOTAL = CENAS.reduce((s, c) => s + c.compassos * COMPASSO, 0);

// Quadro (f, a partir do corte) em que a narração diz uma palavra da legenda
export const momentoDaPalavra = (i: number, palavra: string, ocorrencia = 0): number => {
  const limpa = (t: string) => t.trim().toLowerCase().replace(/[.,!?;:]+$/u, "");
  const achadas = narracao.cenas[i].legendas.filter((c) => limpa(c.text) === limpa(palavra));
  const alvo = achadas[ocorrencia];
  if (!alvo) {
    throw new Error(`Palavra "${palavra}" não está na narração da cena ${CENAS[i].id}`);
  }
  return Math.round((alvo.startMs / 1000) * 30);
};

// Atalhos de uma cena: p(palavra) = quadro da palavra falada; frac(x) = fração da fala
export const cena = (i: number) => {
  const fim = fimDaNarracao(i);
  return {
    p: (palavra: string, ocorrencia = 0) => momentoDaPalavra(i, palavra, ocorrencia),
    frac: (x: number) => Math.round(x * fim),
    fim,
  };
};
