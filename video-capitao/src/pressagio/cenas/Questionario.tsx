import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 10 · Questionário. "O que cada onda investiga": a matriz de conteúdo do documento
// (6 frentes x 4 ondas) em perspectiva. As linhas entram em ordem; em "A Onda 1 mede tudo" a
// coluna 1 inteira acende; em "o foco muda" as colunas 2 a 4 acendem com intensidades diferentes
// (rótulos do documento); em "núcleo de perguntas" a linha "Prefeitura x prefeito" vira lima de
// ponta a ponta; em "comparar" arcos lima ligam cada onda de volta à linha de base.
const I = 9;
const c = cena(I);

const T = {
  linhas: 0,
  cabecalho: 6,
  onda1: c.p("Onda") - 6,
  coluna1: c.p("mede") - 6,
  foco: c.p("foco") - 6,
  nucleo: c.p("núcleo") - 6,
  comparar: c.p("comparar") - 8,
  volta: 192,
};

const ONDAS = [
  { nome: "Onda 1", quando: "jan 2027" },
  { nome: "Onda 2", quando: "mai 2027" },
  { nome: "Onda 3", quando: "set 2027" },
  { nome: "Onda 4", quando: "jan 2028" },
];

// Página 09 do documento. Peso = intensidade visual do rótulo (Completo pesa mais que Resumo).
const PESO: Record<string, number> = {
  Completo: 1,
  Resumo: 0.32,
  "Linha de base": 1,
  "Efeito das ações": 0.78,
  Cenários: 0.72,
  "Cenários e transferência": 0.86,
  "Completo, nomeado": 1,
  Acompanha: 0.4,
  Aprofunda: 0.86,
  "Primeiros sinais": 1,
  "Teste de atributos": 0.7,
  "Teste de mensagens": 0.84,
  "Validação final": 1,
};
const NUCLEO = 1;
const FRENTES: { nome: string; celulas: string[] }[] = [
  { nome: "Prefeitura e secretarias", celulas: ["Completo", "Completo", "Resumo", "Resumo"] },
  { nome: "Prefeitura x prefeito", celulas: ["Núcleo fixo", "Núcleo fixo", "Núcleo fixo", "Núcleo fixo"] },
  { nome: "Conhecimento de entregas", celulas: ["Linha de base", "Efeito das ações", "Resumo", "Resumo"] },
  { nome: "Voto e rejeição (motivo)", celulas: ["Linha de base", "Cenários", "Cenários e transferência", "Completo, nomeado"] },
  { nome: "Câmara e vereadores", celulas: ["Linha de base", "Acompanha", "Aprofunda", "Acompanha"] },
  { nome: "Posicionamento de reeleição", celulas: ["Primeiros sinais", "Teste de atributos", "Teste de mensagens", "Validação final"] },
];

const grade = (fmt: Formato) => {
  if (fmt.vertical) {
    const pad = 22;
    const x0 = fmt.conteudo.x0 + pad;
    const largura = fmt.conteudo.x1 - fmt.conteudo.x0 - 2 * pad;
    const rotulo = 222;
    const gap = 8;
    return {
      pad,
      x0,
      rotulo,
      gap,
      col: (largura - rotulo - gap * 4) / 4,
      topo: 442,
      cab: 96,
      linha: 132,
      vgap: 12,
      fonteRotulo: 26,
      fonteCelula: 22,
      tituloTam: 58,
      largura,
    };
  }
  const pad = 30;
  const x0 = fmt.conteudo.x0 + pad;
  const largura = fmt.conteudo.x1 - fmt.conteudo.x0 - 2 * pad;
  const rotulo = 384;
  const gap = 10;
  return {
    pad,
    x0,
    rotulo,
    gap,
    col: (largura - rotulo - gap * 4) / 4,
    topo: 346,
    cab: 66,
    linha: 62,
    vgap: 8,
    fonteRotulo: 26,
    fonteCelula: 24,
    tituloTam: 64,
    largura,
  };
};
type Grade = ReturnType<typeof grade>;

const xCol = (g: Grade, j: number) => g.rotulo + g.gap + j * (g.col + g.gap);
const yLin = (g: Grade, r: number) => g.cab + g.vgap + r * (g.linha + g.vgap);
const iniCelula = (j: number, r: number) => (j === 0 ? T.coluna1 + r * 3 : T.foco + (j - 1) * 10 + r * 3);

const Celula: React.FC<{ g: Grade; j: number; r: number; texto: string }> = ({ g, j, r, texto }) => {
  const f = useF();
  const ini = iniCelula(j, r);
  const acende = prog(f, ini, 16);
  const nucleo = r === NUCLEO ? prog(f, T.nucleo + j * 5, 14) : 0;
  const peso = r === NUCLEO ? 0.9 : j === 0 ? 1 : (PESO[texto] ?? 0.6);
  const flash = interpolate(f, [ini, ini + 6, ini + 26], [0, 1, 0], clamp);
  // Sobre o painel claro: célula vazia é só um contorno; acesa vira cartão branco (ou dourado
  // claro quando o rótulo pesa mais, azul claro na coluna da linha de base) que sobe em Z
  const corAcesa = j === 0 ? COR.azulClaro : peso >= 0.8 ? COR.douradoFundo : COR.branco;
  const fundo = nucleo > 0 ? `rgba(126,211,33,${0.25 + 0.75 * nucleo})` : acende > 0 ? corAcesa : "rgba(26,42,74,0.03)";
  return (
    <div
      style={{
        position: "absolute",
        left: xCol(g, j),
        top: yLin(g, r),
        width: g.col,
        height: g.linha,
        boxSizing: "border-box",
        borderRadius: 12,
        border: nucleo > 0.5 ? `2px solid ${COR.lima}` : acende > 0 ? `1.5px solid rgba(26,42,74,${0.12 + 0.3 * peso})` : "1.5px dashed rgba(26,42,74,0.16)",
        background: fundo,
        boxShadow:
          nucleo > 0
            ? `0 0 ${24 * nucleo}px rgba(126,211,33,0.55)`
            : acende > 0
              ? `0 ${10 * acende}px ${22 * acende}px rgba(26,42,74,${0.16 * acende}), 0 0 0 ${4 * flash}px rgba(126,211,33,${0.6 * flash})`
              : undefined,
        transform: `translateZ(${18 * acende + 14 * nucleo}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 10px",
        overflow: "hidden",
      }}
    >
      {/* Peso do rótulo: barra na base da célula */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 4,
          width: `${peso * acende * (1 - nucleo) * 100}%`,
          background: j === 0 ? COR.navy : COR.douradoEscuro,
          opacity: 0.8,
        }}
      />
      <span
        style={{
          fontFamily: FONTE_TEXTO,
          fontWeight: 700,
          fontSize: g.fonteCelula,
          lineHeight: 1.15,
          color: nucleo > 0.5 ? COR.navyProfundo : COR.navy,
          opacity: acende * (0.7 + 0.3 * peso),
          translate: `0px ${(1 - acende) * 10}px`,
        }}
      >
        {texto}
      </span>
    </div>
  );
};

// Arcos lima: cada onda volta à linha de base (coluna 1) pelo núcleo fixo
const Arcos: React.FC<{ g: Grade }> = ({ g }) => {
  const f = useF();
  const y = yLin(g, NUCLEO);
  const x1 = xCol(g, 0) + g.col / 2;
  return (
    <svg
      width={g.largura}
      height={g.cab + 8 * (g.linha + g.vgap)}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: "translateZ(40px)" }}
    >
      {[1, 2, 3].map((j) => {
        const x2 = xCol(g, j) + g.col / 2;
        const altura = 30 + j * (g.linha * 0.5);
        const d = `M ${x2} ${y + 4} C ${x2} ${y - altura}, ${x1} ${y - altura}, ${x1 + 14} ${y + 2}`;
        const desenha = prog(f, T.comparar + (j - 1) * 5, 22);
        return (
          <g key={j} opacity={desenha > 0 ? 1 : 0}>
            <path d={d} fill="none" stroke={COR.navy} strokeOpacity={0.18} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - desenha} style={{ filter: "blur(3px)" }} />
            <path d={d} fill="none" stroke={COR.lima} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - desenha} />
            <circle cx={x1 + 14} cy={y + 2} r={8} fill={COR.lima} stroke={COR.navy} strokeWidth={2.5} opacity={interpolate(desenha, [0.85, 1], [0, 1], clamp)} />
          </g>
        );
      })}
    </svg>
  );
};

export const Questionario: React.FC = () => {
  const fmt = useFormato();
  const g = grade(fmt);
  const f = useF();
  const giro = interpolate(f, [-6, 240], [fmt.vertical ? 9 : 11, fmt.vertical ? 4 : 5], { ...clamp, easing: EASE.suave });
  const desliza = interpolate(f, [-6, 240], [fmt.vertical ? -4 : -5, fmt.vertical ? 2 : 3], clamp);
  const foco = prog(f, T.nucleo, 14) * (1 - prog(f, T.volta, 30));
  const altura = g.cab + 6 * (g.linha + g.vgap);
  const painel = prog(f, -6, 22);
  return (
    <Cena indice={I}>
      <TituloCaixa
        ini={0}
        sobre="Questionário · matriz de conteúdo"
        titulo="O que cada onda *investiga*"
        tamanho={g.tituloTam}
        style={{ position: "absolute", left: fmt.margem, top: fmt.conteudo.y0, maxWidth: fmt.conteudo.x1 - fmt.margem }}
      />
      <div style={{ position: "absolute", left: g.x0, top: g.topo, width: g.largura, height: altura, perspective: 1800 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transformOrigin: "50% 60%",
            transform: `rotateX(${giro}deg) rotateY(${desliza}deg)`,
          }}
        >
          {/* Painel branco da matriz, inclinado junto com ela */}
          <div
            style={{
              position: "absolute",
              left: -g.pad,
              top: -g.pad,
              width: g.largura + 2 * g.pad,
              height: altura + 2 * g.pad,
              borderRadius: 26,
              background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
              boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
              opacity: painel,
              transform: `translateZ(${-60 * (1 - painel)}px)`,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 30, width: 8, height: 80, borderRadius: "0 4px 4px 0", background: COR.lima }} />
          </div>
          {/* Cabeçalho das ondas */}
          {ONDAS.map((o, j) => {
            const a = prog(f, T.cabecalho + j * 4, 16);
            const aceso = j === 0 ? prog(f, T.onda1, 12) : prog(f, T.foco + (j - 1) * 10, 12);
            const cor = j === 0 ? COR.lima : COR.douradoEscuro;
            return (
              <div
                key={o.nome}
                style={{
                  position: "absolute",
                  left: xCol(g, j),
                  top: 0,
                  width: g.col,
                  height: g.cab,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  opacity: a,
                  translate: `0px ${(1 - a) * -20}px`,
                  borderBottom: `4px solid ${cor}`,
                  borderBottomColor: aceso > 0 ? cor : "rgba(26,42,74,0.15)",
                }}
              >
                <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: fmt.vertical ? 30 : 30, lineHeight: 1, color: COR.navy }}>
                  {o.nome}
                </div>
                <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: COR.suave }}>
                  {o.quando}
                </div>
              </div>
            );
          })}
          {/* Linhas: rótulo da frente e as quatro células */}
          {FRENTES.map((fr, r) => {
            const a = prog(f, T.linhas + r * 4, 18);
            const ehNucleo = r === NUCLEO;
            const apaga = ehNucleo ? 1 : 1 - 0.55 * foco;
            const nucleo = ehNucleo ? prog(f, T.nucleo, 14) : 0;
            return (
              <div key={fr.nome} style={{ position: "absolute", inset: 0, opacity: a * apaga, transformStyle: "preserve-3d" }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: yLin(g, r),
                    width: g.rotulo,
                    height: g.linha,
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    paddingRight: 8,
                    translate: `${(1 - a) * -40}px 0px`,
                  }}
                >
                  <div style={{ width: 6, alignSelf: "stretch", margin: "10px 0", borderRadius: 3, background: nucleo > 0 ? COR.lima : COR.douradoEscuro, opacity: 0.6 + 0.4 * nucleo }} />
                  <div
                    style={{
                      fontFamily: FONTE_TITULO,
                      fontWeight: 800,
                      fontSize: g.fonteRotulo,
                      lineHeight: 1.15,
                      color: COR.navy,
                    }}
                  >
                    {fr.nome}
                  </div>
                </div>
                {fr.celulas.map((cel, j) => (
                  <Celula key={j} g={g} j={j} r={r} texto={cel} />
                ))}
              </div>
            );
          })}
          {/* Varredura de luz no núcleo fixo, de ponta a ponta */}
          {(() => {
            const v = interpolate(f, [T.nucleo, T.nucleo + 26], [0, 1], { ...clamp, easing: EASE.suave });
            if (v <= 0 || v >= 1) {
              return null;
            }
            return (
              <div
                style={{
                  position: "absolute",
                  left: v * g.largura - 120,
                  top: yLin(g, NUCLEO) - 10,
                  width: 240,
                  height: g.linha + 20,
                  background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.8), rgba(255,255,255,0))",
                  transform: "translateZ(50px)",
                }}
              />
            );
          })()}
          <Arcos g={g} />
        </div>
      </div>
      <Sfx em={T.coluna1 - 4} som="tick" />
      <Sfx em={T.nucleo - 4} som="swoosh" />
    </Cena>
  );
};
