import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cena, Icone, NomeIcone, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { useFormato } from "../motion/formato";

// Cena 13 · Estratégia de entrega. Sobre um grande painel papel (contraste com o palco navy), um
// trilho de quatro etapas (Anunciar antes, Mostrar durante, Entregar, Provar) se acende na fala
// com progresso lima. Em "A pesquisa mede" o trilho recua para o alto do painel e três medidores
// de anel se montam (Conhecimento, Atribuição, Efeito na avaliação). Os anéis são estrutura de
// medição: marcas e varredura, nunca valor. Tinta navy sobre claro, lima como ação.
const I = 12;
const c = cena(I);

const T = {
  painel: -4,
  titulo: 0,
  trilho: 4,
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
          top: TRILHO_Y - 4,
          width: (fim - inicio) * base,
          height: 8,
          borderRadius: 4,
          background: COR.borda,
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
              top: TRILHO_Y - (k % 2 === 0 ? 26 : 18),
              width: 2,
              height: k % 2 === 0 ? 14 : 8,
              background: COR.douradoEscuro,
              opacity: 0.45 * a,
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
              top: TRILHO_Y - 6,
              width: Math.max(0, alcance - inicio),
              height: 12,
              borderRadius: 6,
              background: `linear-gradient(90deg, rgba(126,211,33,0.55), ${COR.lima})`,
              boxShadow: "0 0 16px rgba(126,211,33,0.5)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: alcance - 13,
              top: TRILHO_Y - 13,
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: COR.lima,
              border: `4px solid ${COR.branco}`,
              boxSizing: "border-box",
              boxShadow: "0 0 20px rgba(126,211,33,0.9)",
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
  // Atual: lima com ícone navy. Já dita: navy com ícone lima. Futura: branca com contorno.
  const fundo = aceso ? (atual ? COR.lima : COR.navy) : COR.branco;
  const corIcone = aceso ? (atual ? COR.navyProfundo : COR.lima) : COR.suave;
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
            border: `4px solid ${COR.lima}`,
            scale: `${1 + 1.1 * pulso}`,
            opacity: (1 - pulso) * 0.9,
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
          background: fundo,
          border: `4px solid ${aceso ? COR.lima : COR.borda}`,
          boxShadow: aceso ? `0 10px 24px rgba(26,42,74,0.25), 0 0 ${10 + 26 * atual}px rgba(126,211,33,${0.3 + 0.4 * atual})` : "0 8px 18px rgba(26,42,74,0.12)",
          opacity: surge,
          scale: `${0.6 + 0.4 * surge + (aceso ? 0.14 * (1 - m) : 0)}`,
        }}
      >
        <Icone nome={ETAPAS[k].icone} tamanho={NO * 0.46} cor={corIcone} />
      </div>
      <div
        style={{
          position: "absolute",
          left: x - g.rotuloLargura / 2,
          width: g.rotuloLargura,
          top: TRILHO_Y + NO / 2 + 24,
          textAlign: "center",
          opacity: aceso ? m : 0,
          translate: `0px ${(1 - m) * 34}px`,
        }}
      >
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: COR.douradoEscuro }}>
          {String(k + 1).padStart(2, "0")}
        </div>
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: g.rotuloFonte,
            lineHeight: 1.08,
            letterSpacing: -1,
            marginTop: 6,
            color: COR.navy,
            whiteSpace: g.largura > 1200 ? "nowrap" : "normal",
            opacity: 0.5 + 0.5 * Math.max(atual, todos, ativo === k ? 1 : 0),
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
            <stop offset="0%" stopColor={COR.lima} stopOpacity={1} />
            <stop offset="100%" stopColor={COR.lima} stopOpacity={0} />
          </linearGradient>
        </defs>
        <circle r={R + 22} fill={COR.branco} stroke={COR.borda} strokeWidth={2.5} />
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
              stroke={on ? COR.navy : COR.borda}
              strokeOpacity={on ? (longo ? 0.9 : 0.45) : 0.7}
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
            strokeWidth={8}
            strokeLinecap="round"
          />
          <circle cx={R + 11} cy={0} r={9} fill={COR.lima} stroke={COR.navy} strokeWidth={2.5} />
        </g>
        <circle r={R - 28} fill="none" stroke={COR.douradoEscuro} strokeOpacity={0.35} strokeWidth={1.5} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icone nome={MEDIDORES[k].icone} tamanho={tamanho * 0.3} cor={COR.navy} />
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
  return (
    <div
      style={{
        display: "flex",
        flexDirection: vertical ? "row" : "column",
        alignItems: "center",
        gap: vertical ? 36 : 12,
        width: vertical ? "100%" : 480,
        opacity: f < t - 2 ? 0 : a,
        scale: `${0.8 + 0.2 * m}`,
        transformOrigin: vertical ? "0% 50%" : "50% 30%",
      }}
    >
      <Anel k={k} tamanho={vertical ? 160 : 176} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "flex-start" : "center" }}>
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: vertical ? 46 : 40,
            letterSpacing: -0.5,
            color: COR.navy,
            whiteSpace: "nowrap",
            opacity: texto,
            translate: `${vertical ? (1 - texto) * 30 : 0}px ${vertical ? 0 : (1 - texto) * 22}px`,
          }}
        >
          {MEDIDORES[k].nome}
        </div>
        <div style={{ marginTop: 4, fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: vertical ? 34 : 30, color: COR.suave, whiteSpace: "nowrap", opacity: pergunta }}>
          {MEDIDORES[k].pergunta}
        </div>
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
    ? { largura: larguraUtil - 40, nos: [0.125, 0.375, 0.625, 0.875].map((p) => p * (larguraUtil - 40)), no: 100, rotuloLargura: 214, rotuloFonte: 40 }
    : { largura: 1600, nos: [170, 590, 1010, 1430], no: 124, rotuloLargura: 440, rotuloFonte: 52 };

  // Painel papel que recebe o trilho e os medidores
  const painel = Math.min(1, useMola(T.painel, 16));
  const P = vertical ? { x: conteudo.x0, y: 488, w: larguraUtil, h: conteudo.y1 - 488 } : { x: conteudo.x0, y: 330, w: larguraUtil, h: conteudo.y1 - 330 };

  // Horizontal: o trilho domina o painel e depois sobe e recua; vertical: fica e os medidores entram abaixo
  const recua = vertical ? 0 : interpolate(f, [T.recua, T.recua + 30], [0, 1], { ...clamp, easing: EASE.suave });
  const drift = Math.sin(f / 60) * 1.8;
  const topoTrilho = vertical ? 528 : interpolate(recua, [0, 1], [516, 344]);
  const escala = interpolate(recua, [0, 1], [1, 0.64]);
  const inclina = vertical ? 10 : interpolate(recua, [0, 1], [12, 16]);
  const rotulo = prog(f, T.recua + 8, 18);
  const xTrilho = vertical ? conteudo.x0 + 20 : (fmt.largura - g.largura) / 2;
  const yRotulo = vertical ? 870 : 518;
  const yMedidores = vertical ? 928 : 558;

  return (
    <Cena indice={I}>
      <div
        style={{
          position: "absolute",
          left: P.x,
          top: P.y,
          width: P.w,
          height: P.h,
          borderRadius: 28,
          background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
          boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
          opacity: painel,
          translate: `0px ${(1 - painel) * 80}px`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: COR.lima, transformOrigin: "50% 100%", scale: `1 ${prog(f, T.painel + 10, 20)}` }} />
      </div>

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
          left: P.x,
          width: P.w,
          top: yRotulo,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
          opacity: rotulo,
        }}
      >
        <div style={{ width: (vertical ? 150 : 220) * rotulo, height: 2, background: "linear-gradient(90deg, rgba(128,107,55,0), rgba(128,107,55,0.8))" }} />
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: vertical ? 30 : 26, letterSpacing: 7, color: COR.douradoEscuro, textTransform: "uppercase" }}>
          A pesquisa mede
        </div>
        <div style={{ width: (vertical ? 150 : 220) * rotulo, height: 2, background: "linear-gradient(90deg, rgba(128,107,55,0.8), rgba(128,107,55,0))" }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: P.x + (vertical ? 48 : 0),
          width: P.w - (vertical ? 48 : 0),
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
