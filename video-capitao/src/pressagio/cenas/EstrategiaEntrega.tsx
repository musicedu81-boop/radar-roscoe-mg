import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cena, Icone, NomeIcone, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { useFormato } from "../motion/formato";

// Cena 13 · Estratégia de entrega. Um trilho de quatro etapas em perspectiva (Anunciar antes,
// Mostrar durante, Entregar, Provar) que se acende na fala com progresso lima. Em "A pesquisa
// mede" o trilho recua e três medidores de anel se montam (Conhecimento, Atribuição, Efeito na
// avaliação). Os anéis são estrutura de medição: marcas e varredura, nunca valor.
// Horizontal: trilho largo e medidores em colunas. Vertical: trilho no meio, medidores em linhas.
const I = 12;
const c = cena(I);

const T = {
  titulo: 0,
  trilho: 0,
  etapas: [c.p("anunciar") - 6, c.p("mostrar") - 6, c.p("entregar") - 6, c.p("provar") - 6],
  recua: c.p("pesquisa") - 10,
  medidores: [c.p("conhecimento") - 6, c.p("atribuição") - 6, c.p("efeito") - 6],
};

const ETAPAS: { nome: string; icone: NomeIcone }[] = [
  { nome: "Anunciar antes", icone: "balao" },
  { nome: "Mostrar durante", icone: "relogio" },
  { nome: "Entregar", icone: "predio" },
  { nome: "Provar", icone: "check" },
];

const MEDIDORES: { nome: string; pergunta: string; icone: NomeIcone }[] = [
  { nome: "Conhecimento", pergunta: "Sabe que existe?", icone: "lampada" },
  { nome: "Atribuição", pergunta: "Sabe que é do prefeito?", icone: "pessoas" },
  { nome: "Efeito na avaliação", pergunta: "Avalia melhor?", icone: "grafico" },
];

type GeoTrilho = { largura: number; nos: number[]; no: number; rotuloLargura: number; rotuloFonte: number };

const TRILHO_Y = 60; // altura do trilho dentro do palco

const Trilho: React.FC<{ g: GeoTrilho }> = ({ g }) => {
  const f = useF();
  const inicio = 20;
  const fim = g.largura - 20;
  const base = prog(f, T.trilho, 34);
  // Progresso lima: chega a cada nó quando a voz diz a etapa e, em "A pesquisa", vai ao fim
  const alcance = interpolate(
    f,
    [T.trilho + 6, T.etapas[0] + 8, T.etapas[1], T.etapas[1] + 12, T.etapas[2], T.etapas[2] + 12, T.etapas[3], T.etapas[3] + 12, T.recua, T.recua + 36],
    [inicio, g.nos[0], g.nos[0], g.nos[1], g.nos[1], g.nos[2], g.nos[2], g.nos[3], g.nos[3], fim],
    { ...clamp, easing: EASE.suave },
  );
  const ativo = T.etapas.reduce((acc, t, k) => (f >= t ? k : acc), -1);
  const vivo = f >= T.trilho + 6;
  const marcas = Math.round(g.largura / 42);
  return (
    <div style={{ position: "relative", width: g.largura, height: 380 }}>
      <div
        style={{
          position: "absolute",
          left: inicio,
          width: Math.max(0, alcance - inicio),
          top: TRILHO_Y + 24,
          height: 90,
          background: "radial-gradient(ellipse at 50% 0%, rgba(126,211,33,0.22) 0%, rgba(126,211,33,0) 70%)",
          opacity: vivo ? 1 : 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: inicio,
          top: TRILHO_Y - 3,
          width: (fim - inicio) * base,
          height: 6,
          borderRadius: 3,
          background: "linear-gradient(90deg, rgba(201,183,126,0.6), rgba(201,183,126,0.2))",
        }}
      />
      {Array.from({ length: marcas + 1 }, (_, k) => {
        const x = inicio + (k * (fim - inicio)) / marcas;
        const a = interpolate(base, [k / (marcas + 1), k / (marcas + 1) + 0.06], [0, 1], clamp);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x - 1,
              top: TRILHO_Y - (k % 2 === 0 ? 24 : 16),
              width: 2,
              height: k % 2 === 0 ? 14 : 8,
              background: COR.douradoClaro,
              opacity: 0.4 * a,
            }}
          />
        );
      })}
      {vivo ? (
        <>
          <div
            style={{
              position: "absolute",
              left: inicio,
              top: TRILHO_Y - 5,
              width: Math.max(0, alcance - inicio),
              height: 10,
              borderRadius: 5,
              background: `linear-gradient(90deg, rgba(126,211,33,0.3), ${COR.lima})`,
              boxShadow: "0 0 22px rgba(126,211,33,0.55)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: alcance - 24,
              top: TRILHO_Y - 24,
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(126,211,33,0.7) 35%, rgba(126,211,33,0) 70%)",
            }}
          />
        </>
      ) : null}
      {ETAPAS.map((e, k) => (
        <Etapa key={e.nome} k={k} ativo={ativo} g={g} />
      ))}
    </div>
  );
};

const Etapa: React.FC<{ k: number; ativo: number; g: GeoTrilho }> = ({ k, ativo, g }) => {
  const f = useF();
  const t = T.etapas[k];
  const m = Math.min(1, useMola(t, 12));
  const aceso = f >= t;
  const pulso = interpolate(f, [t, t + 26], [0, 1], clamp);
  const atual = ativo === k && f < T.recua ? 1 : 0;
  const todos = interpolate(f, [T.recua, T.recua + 20], [0, 1], clamp);
  const surge = prog(f, T.trilho + 4 + k * 4, 18);
  const x = g.nos[k];
  const NO = g.no;
  return (
    <>
      {aceso ? (
        <div
          style={{
            position: "absolute",
            left: x - NO / 2,
            top: TRILHO_Y - NO / 2,
            width: NO,
            height: NO,
            borderRadius: "50%",
            border: `3px solid ${COR.lima}`,
            scale: `${1 + 1.1 * pulso}`,
            opacity: (1 - pulso) * 0.8,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x - NO / 2,
          top: TRILHO_Y - NO / 2,
          width: NO,
          height: NO,
          boxSizing: "border-box",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: aceso ? (atual ? COR.lima : "rgba(20,40,30,0.95)") : COR.navyProfundo,
          border: `3px solid ${aceso ? COR.lima : "rgba(201,183,126,0.45)"}`,
          boxShadow: aceso ? `0 0 ${18 + 26 * atual}px rgba(126,211,33,${0.3 + 0.3 * atual})` : "0 10px 30px rgba(2,6,20,0.5)",
          opacity: surge,
          scale: `${0.6 + 0.4 * surge + (aceso ? 0.14 * (1 - m) : 0)}`,
        }}
      >
        <Icone nome={ETAPAS[k].icone} tamanho={NO * 0.46} cor={aceso ? (atual ? COR.navyProfundo : COR.lima) : COR.douradoClaro} />
      </div>
      <div
        style={{
          position: "absolute",
          left: x - g.rotuloLargura / 2,
          width: g.rotuloLargura,
          top: TRILHO_Y + NO / 2 + 26,
          textAlign: "center",
          opacity: aceso ? m : 0,
          translate: `0px ${(1 - m) * 34}px`,
        }}
      >
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: COR.douradoClaro }}>
          {String(k + 1).padStart(2, "0")}
        </div>
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: g.rotuloFonte,
            lineHeight: 1.08,
            letterSpacing: -1,
            marginTop: 8,
            color: COR.tinta,
            whiteSpace: g.largura > 1200 ? "nowrap" : "normal",
            opacity: 0.6 + 0.4 * Math.max(atual, todos, ativo === k ? 1 : 0),
          }}
        >
          {ETAPAS[k].nome}
        </div>
      </div>
    </>
  );
};

// Anel de medição: as marcas se acendem em volta (estrutura) e um arco de varredura gira.
const Anel: React.FC<{ k: number; tamanho: number }> = ({ k, tamanho }) => {
  const f = useF();
  const t = T.medidores[k];
  const monta = prog(f, t + 2, 28);
  const R = 100;
  const TICKS = 60;
  const giro = (f - t) * 2.6 - 90;
  return (
    <div style={{ position: "relative", width: tamanho, height: tamanho, flex: "none" }}>
      <svg viewBox="-130 -130 260 260" width={tamanho} height={tamanho} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`varre-${k}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COR.lima} stopOpacity={0.95} />
            <stop offset="100%" stopColor={COR.lima} stopOpacity={0} />
          </linearGradient>
        </defs>
        <circle r={R + 22} fill="rgba(11,21,48,0.82)" stroke={COR.vidroBorda} strokeWidth={2} />
        {Array.from({ length: TICKS }, (_, i) => {
          const ang = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
          const on = monta * TICKS > i;
          const longo = i % 5 === 0;
          const r1 = R - (longo ? 16 : 9);
          return (
            <line
              key={i}
              x1={Math.cos(ang) * r1}
              y1={Math.sin(ang) * r1}
              x2={Math.cos(ang) * R}
              y2={Math.sin(ang) * R}
              stroke={COR.douradoClaro}
              strokeOpacity={on ? (longo ? 0.9 : 0.5) : 0.08}
              strokeWidth={longo ? 3.5 : 2.2}
              strokeLinecap="round"
            />
          );
        })}
        <g transform={`rotate(${giro})`} opacity={monta}>
          <path
            d={`M ${R + 11} 0 A ${R + 11} ${R + 11} 0 0 1 ${(R + 11) * Math.cos(1.3)} ${(R + 11) * Math.sin(1.3)}`}
            fill="none"
            stroke={`url(#varre-${k})`}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <circle cx={R + 11} cy={0} r={8} fill={COR.lima} />
        </g>
        <circle r={R - 28} fill="none" stroke={COR.douradoClaro} strokeOpacity={0.2} strokeWidth={1.5} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icone nome={MEDIDORES[k].icone} tamanho={tamanho * 0.3} cor={COR.lima} />
      </div>
    </div>
  );
};

const Medidor: React.FC<{ k: number; vertical: boolean }> = ({ k, vertical }) => {
  const f = useF();
  const t = T.medidores[k];
  const m = useMola(t, 13);
  const a = Math.min(1, m);
  const texto = prog(f, t + 6, 18);
  const pergunta = prog(f, t + 12, 18);
  const nome = (
    <div
      style={{
        fontFamily: FONTE_TITULO,
        fontWeight: 800,
        fontSize: vertical ? 46 : 40,
        letterSpacing: -0.5,
        color: COR.tinta,
        whiteSpace: "nowrap",
        opacity: texto,
        translate: `${vertical ? (1 - texto) * 30 : 0}px ${vertical ? 0 : (1 - texto) * 22}px`,
      }}
    >
      {MEDIDORES[k].nome}
    </div>
  );
  const sub = (
    <div style={{ marginTop: 6, fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: vertical ? 34 : 30, color: COR.tintaSuave, whiteSpace: "nowrap", opacity: pergunta }}>
      {MEDIDORES[k].pergunta}
    </div>
  );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: vertical ? "row" : "column",
        alignItems: "center",
        gap: vertical ? 36 : 14,
        width: vertical ? "100%" : 480,
        opacity: f < t - 2 ? 0 : a,
        scale: `${0.8 + 0.2 * m}`,
        transformOrigin: vertical ? "0% 50%" : "50% 30%",
      }}
    >
      <Anel k={k} tamanho={vertical ? 160 : 210} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "flex-start" : "center" }}>
        {nome}
        {sub}
      </div>
    </div>
  );
};

export const EstrategiaEntrega: React.FC = () => {
  const f = useF();
  const fmt = useFormato();
  const { vertical, conteudo } = fmt;
  const larguraUtil = conteudo.x1 - conteudo.x0;

  const g: GeoTrilho = vertical
    ? { largura: larguraUtil, nos: [0.125, 0.375, 0.625, 0.875].map((p) => p * larguraUtil), no: 100, rotuloLargura: 224, rotuloFonte: 40 }
    : { largura: 1600, nos: [170, 590, 1010, 1430], no: 124, rotuloLargura: 440, rotuloFonte: 52 };

  // Horizontal: o trilho domina e depois sobe e recua; vertical: ele fica e os medidores entram abaixo
  const recua = vertical ? 0 : interpolate(f, [T.recua, T.recua + 30], [0, 1], { ...clamp, easing: EASE.suave });
  const drift = Math.sin(f / 60) * 1.8;
  const topoTrilho = vertical ? 530 : interpolate(recua, [0, 1], [470, 332]);
  const escala = interpolate(recua, [0, 1], [1, 0.64]);
  const inclina = vertical ? 12 : interpolate(recua, [0, 1], [14, 20]);
  const rotulo = prog(f, T.recua + 8, 18);
  const xTrilho = vertical ? conteudo.x0 : (fmt.largura - g.largura) / 2;
  const yRotulo = vertical ? 866 : 518;
  const yMedidores = vertical ? 924 : 566;

  return (
    <Cena indice={I}>
      <div style={{ position: "absolute", left: conteudo.x0, top: conteudo.y0, width: larguraUtil, display: "flex" }}>
        <TituloCaixa ini={T.titulo} sobre="Estratégia de entrega" titulo="Mostrar o que está sendo *feito*" tamanho={vertical ? 64 : 70} />
      </div>

      <div style={{ position: "absolute", left: xTrilho, top: topoTrilho, width: g.largura, perspective: 1800, perspectiveOrigin: "50% -10%" }}>
        <div style={{ transformOrigin: "50% 0%", transform: `scale(${escala}) rotateX(${inclina}deg) rotateY(${drift}deg)`, transformStyle: "preserve-3d" }}>
          <Trilho g={g} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          width: fmt.largura,
          top: yRotulo,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
          opacity: rotulo,
        }}
      >
        <div style={{ width: (vertical ? 150 : 220) * rotulo, height: 2, background: "linear-gradient(90deg, rgba(201,183,126,0), rgba(201,183,126,0.85))" }} />
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: vertical ? 30 : 26, letterSpacing: 7, color: COR.douradoClaro, textTransform: "uppercase" }}>
          A pesquisa mede
        </div>
        <div style={{ width: (vertical ? 150 : 220) * rotulo, height: 2, background: "linear-gradient(90deg, rgba(201,183,126,0.85), rgba(201,183,126,0))" }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: conteudo.x0 + (vertical ? 40 : 0),
          width: larguraUtil - (vertical ? 40 : 0),
          top: yMedidores,
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          justifyContent: "space-between",
          gap: vertical ? 14 : 0,
          padding: vertical ? 0 : "0 40px",
          boxSizing: "border-box",
        }}
      >
        {MEDIDORES.map((m, k) => (
          <Medidor key={m.nome} k={k} vertical={vertical} />
        ))}
      </div>

      <Sfx em={T.recua} som="subida" volume={0.16} />
      <Sfx em={T.medidores[0] - 4} som="tick" volume={0.14} />
    </Cena>
  );
};
