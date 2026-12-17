import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, Icone, NomeIcone, prog, Selo, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 12 · Plano de ação. "Do número ao plano de ação": três linhas "sinal → ação" da página 11
// do documento. Cada sinal (o que a pesquisa pode mostrar) entra da esquerda, uma seta lima se
// desenha e a ação vira de frente quando a voz a diz: presença no território, plano de 90 dias
// (o 90 conta) e comunicação de resultado. No vertical, cada sinal fica em cima da sua ação.
const I = 11;
const c = cena(I);

const ACAO = [c.p("presença") - 6, c.p("plano") - 6, c.p("comunicação") - 6];
const T = {
  selo: 24,
  sinal: ACAO.map((t) => t - 24),
  seta: ACAO.map((t) => t - 14),
  acao: ACAO,
  noventa: c.p("90") - 8,
  final: c.p("resultado") + 12,
};

type Linha = { sinal: string; iconeSinal: NomeIcone; acao: React.ReactNode; iconeAcao: NomeIcone };
const LINHAS: Linha[] = [
  { sinal: "Rejeição alta numa região", iconeSinal: "mapa", acao: "Presença do prefeito no território", iconeAcao: "pessoas" },
  {
    sinal: "Secretaria mal avaliada",
    iconeSinal: "predio",
    acao: null, // montada com o Contador do 90
    iconeAcao: "relogio",
  },
  { sinal: "Entrega desconhecida", iconeSinal: "lupa", acao: "Comunicação de resultado", iconeAcao: "jornal" },
];

const layout = (fmt: Formato) => {
  if (fmt.vertical) {
    const x0 = fmt.conteudo.x0 + 24;
    const largura = fmt.conteudo.x1 - fmt.conteudo.x0 - 48;
    return {
      vertical: true,
      painel: { left: fmt.conteudo.x0, top: 432, width: fmt.conteudo.x1 - fmt.conteudo.x0, height: 1010 },
      linha: (k: number) => {
        const topo = 456 + k * 328;
        return {
          sinal: { left: x0, top: topo, width: largura - 90, height: 124 },
          acao: { left: x0 + 50, top: topo + 170, width: largura - 50, height: 146 },
          seta: { x: x0 + 100, y0: topo + 124, y1: topo + 170 },
        };
      },
      tituloTam: 58,
      texto: 34,
      textoAcao: 38,
      selo: { left: fmt.conteudo.x0, top: 390 },
    };
  }
  const x0 = fmt.conteudo.x0 + 32;
  const larguraSinal = 660;
  const xAcao = x0 + larguraSinal + 200;
  return {
    vertical: false,
    painel: { left: fmt.conteudo.x0, top: 322, width: fmt.conteudo.x1 - fmt.conteudo.x0, height: fmt.conteudo.y1 - 336 },
    linha: (k: number) => {
      const topo = 348 + k * 170;
      return {
        sinal: { left: x0, top: topo + 8, width: larguraSinal, height: 132 },
        acao: { left: xAcao, top: topo, width: fmt.conteudo.x1 - 32 - xAcao, height: 148 },
        seta: { x0: x0 + larguraSinal + 22, x1: xAcao - 22, y: topo + 74 },
      };
    },
    tituloTam: 64,
    texto: 36,
    textoAcao: 40,
    selo: { left: fmt.conteudo.x1 - 250, top: 196 },
  };
};
type Layout = ReturnType<typeof layout>;

const Seta: React.FC<{ k: number; L: Layout }> = ({ k, L }) => {
  const f = useF();
  const desenha = interpolate(f, [T.seta[k], T.seta[k] + 16], [0, 1], { ...clamp, easing: EASE.entrada });
  const pulso = ((f - T.seta[k]) % 40) / 40;
  if (desenha <= 0) {
    return null;
  }
  const geo = L.linha(k).seta as { x0?: number; x1?: number; y?: number; x?: number; y0?: number; y1?: number };
  const horizontal = !L.vertical;
  const comp = horizontal ? (geo.x1 ?? 0) - (geo.x0 ?? 0) : (geo.y1 ?? 0) - (geo.y0 ?? 0);
  const caixa: React.CSSProperties = horizontal
    ? { left: geo.x0, top: (geo.y ?? 0) - 20, width: comp, height: 40 }
    : { left: (geo.x ?? 0) - 20, top: geo.y0, width: 40, height: comp };
  return (
    <svg style={{ position: "absolute", ...caixa, overflow: "visible" }} width={horizontal ? comp : 40} height={horizontal ? 40 : comp}>
      <defs>
        <linearGradient
          id={`seta-${k}`}
          gradientUnits="userSpaceOnUse"
          x1={horizontal ? 0 : 20}
          y1={horizontal ? 20 : 0}
          x2={horizontal ? comp : 20}
          y2={horizontal ? 20 : comp}
        >
          <stop offset="0" stopColor={COR.navy} stopOpacity={0.55} />
          <stop offset="1" stopColor={COR.lima} />
        </linearGradient>
      </defs>
      {(() => {
        const fim = (comp - 16) * desenha;
        const p1 = horizontal ? { x1: 0, y1: 20, x2: fim, y2: 20 } : { x1: 20, y1: 0, x2: 20, y2: fim };
        const ponto = pulso * fim;
        const ponta = horizontal
          ? `M ${comp - 24} 7 L ${comp - 4} 20 L ${comp - 24} 33`
          : `M 7 ${comp - 22} L 20 ${comp - 2} L 33 ${comp - 22}`;
        return (
          <>
            <line {...p1} stroke={COR.lima} strokeOpacity={0.3} strokeWidth={14} strokeLinecap="round" style={{ filter: "blur(5px)" }} />
            <line {...p1} stroke={`url(#seta-${k})`} strokeWidth={6} strokeLinecap="round" />
            <circle
              cx={horizontal ? ponto : 20}
              cy={horizontal ? 20 : ponto}
              r={7}
              fill={COR.lima}
              stroke={COR.navy}
              strokeWidth={2}
              opacity={desenha >= 1 ? 0.95 * Math.sin(pulso * Math.PI) : 0}
            />
            <path d={ponta} fill="none" stroke={COR.lima} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={interpolate(desenha, [0.8, 1], [0, 1], clamp)} />
          </>
        );
      })()}
    </svg>
  );
};

const CartaoSinal: React.FC<{ k: number; L: Layout }> = ({ k, L }) => {
  const m = useMola(T.sinal[k], 14);
  const a = Math.min(1, Math.max(0, m));
  const box = L.linha(k).sinal;
  const l = LINHAS[k];
  return (
    <div style={{ position: "absolute", ...box, perspective: 1400 }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          borderRadius: 20,
          background: COR.branco,
          border: `1.5px solid ${COR.borda}`,
          boxShadow: "0 16px 36px rgba(26,42,74,0.14)",
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "0 30px",
          opacity: a,
          transformOrigin: "0% 50%",
          transform: `rotateY(${(1 - m) * -50}deg) translateX(${(1 - m) * -60}px)`,
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            flex: "none",
            borderRadius: 999,
            border: `2px solid ${COR.alerta}`,
            background: "rgba(224,121,91,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icone nome={l.iconeSinal} tamanho={38} cor={COR.alerta} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: COR.suave }}>
            Se a pesquisa mostrar
          </div>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 700, fontSize: L.texto, lineHeight: 1.1, color: COR.navy }}>{l.sinal}</div>
        </div>
      </div>
    </div>
  );
};

const CartaoAcao: React.FC<{ k: number; L: Layout }> = ({ k, L }) => {
  const f = useF();
  const m = useMola(T.acao[k], 13);
  const a = Math.min(1, Math.max(0, m));
  const box = L.linha(k).acao;
  const l = LINHAS[k];
  // Brilho da ação recém-chegada, que assenta
  const brilho = interpolate(f, [T.acao[k], T.acao[k] + 10, T.acao[k] + 50], [0, 1, 0.3], clamp);
  const texto: React.ReactNode =
    k === 1 ? (
      <>
        Plano de{" "}
        <Contador
          ini={T.noventa}
          valor={90}
          dur={20}
          style={{ background: COR.lima, color: COR.navyProfundo, borderRadius: 10, padding: "0 10px", display: "inline-block", minWidth: "1.3em", textAlign: "center" }}
        />
        {" "}dias com meta pública
      </>
    ) : (
      l.acao
    );
  return (
    <div style={{ position: "absolute", ...box, perspective: 1400 }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          borderRadius: 20,
          background: COR.branco,
          border: `2.5px solid ${COR.lima}`,
          boxShadow: `0 18px 40px rgba(26,42,74,0.16), 0 0 ${10 + 30 * brilho}px rgba(126,211,33,${0.25 + 0.35 * brilho})`,
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "0 32px",
          opacity: a,
          position: "relative",
          overflow: "hidden",
          transformOrigin: L.vertical ? "50% 0%" : "100% 50%",
          transform: L.vertical ? `rotateX(${(1 - m) * 60}deg)` : `rotateY(${(1 - m) * 55}deg) translateX(${(1 - m) * 60}px)`,
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: COR.lima }} />
        <div
          style={{
            width: 76,
            height: 76,
            flex: "none",
            borderRadius: 999,
            background: COR.lima,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 6,
          }}
        >
          <Icone nome={l.iconeAcao} tamanho={42} cor={COR.navyProfundo} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: COR.navy, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: COR.lima }} />
            A ação é
          </div>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: L.textoAcao, lineHeight: 1.1, color: COR.navy, letterSpacing: -0.5 }}>{texto}</div>
        </div>
      </div>
    </div>
  );
};

export const PlanoAcao: React.FC = () => {
  const fmt = useFormato();
  const L = layout(fmt);
  const f = useF();
  const giroY = interpolate(f, [-6, 240], [L.vertical ? 0 : 7, L.vertical ? 0 : 2], { ...clamp, easing: EASE.suave });
  const giroX = interpolate(f, [-6, 240], [L.vertical ? 8 : 4, L.vertical ? 3 : 1], { ...clamp, easing: EASE.suave });
  const selo = prog(f, T.selo, 14);
  const painel = prog(f, -6, 22);
  return (
    <Cena indice={I}>
      <TituloCaixa
        ini={0}
        sobre="Plano de ação · interpretação e recomendação"
        titulo="Do número ao plano de *ação*"
        tamanho={L.tituloTam}
        style={{ position: "absolute", left: fmt.margem, top: fmt.conteudo.y0, maxWidth: fmt.conteudo.x1 - fmt.margem }}
      />
      <div style={{ position: "absolute", ...L.selo, opacity: selo }}>
        <Selo ini={T.selo} tipo="rec" tamanho={22} />
      </div>
      <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: "50% 55%" }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${giroY}deg) rotateX(${giroX}deg)` }}>
          {/* Painel claro sob as três linhas */}
          <div
            style={{
              position: "absolute",
              ...L.painel,
              borderRadius: 28,
              background: `linear-gradient(170deg, ${COR.papel} 0%, #F4F2EC 100%)`,
              boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
              opacity: painel,
              transform: `translateZ(${-60 * (1 - painel)}px)`,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 36, width: 8, height: 90, borderRadius: "0 4px 4px 0", background: COR.lima }} />
          </div>
          {LINHAS.map((l, k) => {
            // A linha mais recente fica em foco; as anteriores recuam um pouco e voltam no fim
            const proxima = k < 2 ? prog(f, T.sinal[k + 1], 14) : 0;
            const volta = prog(f, T.final, 24);
            const recua = proxima * (1 - volta);
            return (
              <div key={l.sinal} style={{ position: "absolute", inset: 0, opacity: 1 - 0.38 * recua }}>
                <CartaoSinal k={k} L={L} />
                <Seta k={k} L={L} />
                <CartaoAcao k={k} L={L} />
              </div>
            );
          })}
        </div>
      </div>
      {T.seta.map((t, k) => (
        <Sfx key={k} em={t + 4} som="tick" volume={0.18} />
      ))}
    </Cena>
  );
};
