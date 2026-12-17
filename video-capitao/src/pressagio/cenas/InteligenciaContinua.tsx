import React from "react";
import { interpolate, random } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cena, Icone, NomeIcone, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { useFormato } from "../motion/formato";

// Cena 15 · Inteligência contínua. Um radar grande (disco claro, tinta navy, feixe lima) varre a
// cidade entre as ondas; cada sinal (Clipping diário, Demandas das secretarias, Votação de 2024
// por zona, Grupos focais) acende exatamente quando o feixe passa por ele, no instante em que a
// voz o nomeia, e entra na lista do painel papel com um conector. No fim, a regra do documento
// num grande painel claro: "A pesquisa mede o quê. O grupo focal explica o porquê."
const I = 14;
const c = cena(I);

const T = {
  painel: -4,
  titulo: 0,
  radar: 0,
  sinais: [c.p("clipping") - 6, c.p("demandas") - 6, c.p("votação") - 6, c.p("grupos") - 6],
  regra: 165,
  regra2: 178,
};

const SINAIS: { nome: string; icone: NomeIcone; raio: number }[] = [
  { nome: "Clipping diário", icone: "jornal", raio: 0.62 },
  { nome: "Demandas das secretarias", icone: "predio", raio: 0.8 },
  { nome: "Votação de 2024 por zona", icone: "mapa", raio: 0.45 },
  { nome: "Grupos focais", icone: "pessoas", raio: 0.7 },
];

// Feixe: ângulo em graus (0 = para cima), girando no sentido anti-horário. Cada sinal fica no
// ângulo em que o feixe passa no quadro da sua palavra: os quatro caem na metade esquerda, de
// cima para baixo, na ordem da lista.
const VEL = 1.6;
const A0 = 430;
const anguloFeixe = (f: number) => A0 - f * VEL;
const anguloSinal = (k: number) => anguloFeixe(T.sinais[k] + 6);
const atras = (feixe: number, alvo: number) => (((alvo - feixe) % 360) + 360) % 360; // graus desde a passagem

const pos = (cx: number, cy: number, r: number, graus: number) => {
  const a = ((graus - 90) * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
};

const PONTOS = Array.from({ length: 34 }, (_, i) => ({
  ang: random(`ic-ang-${i}`) * 360,
  r: 0.15 + 0.8 * Math.sqrt(random(`ic-r-${i}`)),
  tam: 2 + random(`ic-t-${i}`) * 3,
}));

type Geo = { cx: number; cy: number; R: number };

const RadarGrande: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useF();
  const surge = prog(f, T.radar, 34);
  const feixe = anguloFeixe(f);
  const { cx, cy, R } = g;
  return (
    <div style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, opacity: surge, scale: `${0.85 + 0.15 * surge}` }}>
      <div
        style={{
          position: "absolute",
          inset: -18,
          borderRadius: "50%",
          background: COR.papel,
          border: `2px solid ${COR.douradoClaro}`,
          boxShadow: "0 30px 70px rgba(2,6,20,0.5)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COR.branco} 0%, ${COR.papel} 70%, #F1EEE2 100%)`,
          border: `3px solid ${COR.douradoEscuro}`,
        }}
      />
      <svg viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} width={R * 2} height={R * 2} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {[0.25, 0.5, 0.75].map((k) => (
          <circle key={k} r={R * k} fill="none" stroke={COR.navy} strokeOpacity={0.16} strokeWidth={1.6} />
        ))}
        <path d={`M ${-R} 0 H ${R} M 0 ${-R} V ${R}`} stroke={COR.navy} strokeOpacity={0.1} strokeWidth={1.4} />
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          const longo = i % 6 === 0;
          const r1 = R - (longo ? 24 : 13);
          return (
            <line
              key={i}
              x1={Math.cos(a) * r1}
              y1={Math.sin(a) * r1}
              x2={Math.cos(a) * (R - 5)}
              y2={Math.sin(a) * (R - 5)}
              stroke={COR.navy}
              strokeOpacity={longo ? 0.55 : 0.25}
              strokeWidth={longo ? 2.6 : 1.5}
            />
          );
        })}
        {/* Pontos de fundo que escurecem quando o feixe passa */}
        {PONTOS.map((p, i) => {
          const d = atras(feixe, p.ang);
          const b = Math.exp(-d / 50);
          const q = pos(0, 0, p.r * R, p.ang);
          return <circle key={i} cx={q.x} cy={q.y} r={p.tam} fill={COR.navy} opacity={0.12 + 0.45 * b} />;
        })}
      </svg>
      {/* Feixe de varredura: borda nítida na frente, rastro lima atrás */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `conic-gradient(from ${feixe}deg, rgba(126,211,33,0.42) 0deg, rgba(126,211,33,0.1) 36deg, rgba(126,211,33,0) 75deg, transparent 360deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: R - 2,
          top: 0,
          width: 4,
          height: R,
          transformOrigin: "50% 100%",
          rotate: `${feixe}deg`,
          background: `linear-gradient(0deg, rgba(126,211,33,0.3), ${COR.lima})`,
        }}
      />
      <div style={{ position: "absolute", left: R - 11, top: R - 11, width: 22, height: 22, borderRadius: "50%", background: COR.navy, border: `4px solid ${COR.lima}`, boxSizing: "border-box" }} />
      {SINAIS.map((s, k) => (
        <Sinal key={s.nome} k={k} R={R} feixe={feixe} />
      ))}
    </div>
  );
};

// Mola simples (sem hook) para os sinais
const molaSimples = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-x / 5) * Math.cos(x / 4.5));

const Sinal: React.FC<{ k: number; R: number; feixe: number }> = ({ k, R, feixe }) => {
  const f = useF();
  const t = T.sinais[k];
  if (f < t + 4) {
    return null;
  }
  const q = pos(R, R, SINAIS[k].raio * R, anguloSinal(k));
  const d = atras(feixe, anguloSinal(k));
  const brilho = Math.exp(-d / 70);
  const onda = (d % 360) / 70;
  const m = Math.min(1, molaSimples(f - t - 4));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: q.x - 30,
          top: q.y - 30,
          width: 60,
          height: 60,
          borderRadius: "50%",
          border: `3px solid ${COR.lima}`,
          scale: `${0.4 + 1.6 * Math.min(1, onda)}`,
          opacity: Math.max(0, 1 - onda),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: q.x - 14,
          top: q.y - 14,
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: COR.lima,
          border: `4px solid ${COR.navy}`,
          boxSizing: "border-box",
          boxShadow: `0 0 ${10 + 24 * brilho}px rgba(126,211,33,${0.5 + 0.5 * brilho})`,
          scale: `${m}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: q.x + 20,
          top: q.y - 36,
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: 26,
          color: COR.navy,
          opacity: m,
        }}
      >
        {String(k + 1).padStart(2, "0")}
      </div>
    </>
  );
};

const Item: React.FC<{ k: number; tamanho: number }> = ({ k, tamanho }) => {
  const f = useF();
  const t = T.sinais[k];
  const m = useMola(t + 2, 13);
  const a = Math.min(1, m);
  const icone = tamanho * 1.7;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: f < t ? 0 : a, translate: `${(1 - a) * -40}px 0px` }}>
      <div
        style={{
          width: icone,
          height: icone,
          flex: "none",
          borderRadius: "50%",
          background: COR.navy,
          border: `3px solid ${COR.lima}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 ${24 * (1 - prog(f, t + 4, 30))}px rgba(126,211,33,0.8)`,
        }}
      >
        <Icone nome={SINAIS[k].icone} tamanho={icone * 0.52} cor={COR.lima} />
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: tamanho * 0.55, letterSpacing: 3, color: COR.douradoEscuro }}>
        {String(k + 1).padStart(2, "0")}
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: tamanho, letterSpacing: -0.5, color: COR.navy, whiteSpace: "nowrap" }}>
        {SINAIS[k].nome}
      </div>
    </div>
  );
};

// Linha da regra: palavras sobem com máscara; a palavra-chave em dourado escuro com sublinhado lima
const LinhaRegra: React.FC<{ ini: number; texto: string; chave: string; tamanho: number }> = ({ ini, texto, chave, tamanho }) => {
  const f = useF();
  const palavras = texto.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: tamanho * 0.26,
        fontFamily: FONTE_TITULO,
        fontWeight: 800,
        fontSize: tamanho,
        lineHeight: 1.08,
        letterSpacing: -tamanho * 0.02,
        color: COR.navy,
      }}
    >
      {palavras.map((p, i) => {
        const a = prog(f, ini + i * 3, 18);
        const ehChave = p.replace(/[.,]/g, "") === chave;
        const linha = ehChave ? prog(f, ini + i * 3 + 10, 18) : 0;
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: tamanho * 0.12 }}>
            <span
              style={{
                display: "inline-block",
                position: "relative",
                translate: `0px ${(1 - a) * tamanho}px`,
                opacity: a,
                color: ehChave ? COR.douradoEscuro : undefined,
              }}
            >
              {p}
              {ehChave ? (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    bottom: -tamanho * 0.04,
                    height: Math.max(5, tamanho * 0.07),
                    width: `${linha * 100}%`,
                    background: COR.lima,
                    borderRadius: 4,
                  }}
                />
              ) : null}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const InteligenciaContinua: React.FC = () => {
  const f = useF();
  const fmt = useFormato();
  const { vertical, conteudo } = fmt;
  const larguraUtil = conteudo.x1 - conteudo.x0;

  const g: Geo = vertical ? { cx: fmt.largura / 2, cy: 764, R: 350 } : { cx: 1410, cy: 548, R: 318 };
  // Painel papel da lista de sinais
  const P = vertical
    ? { x: conteudo.x0, y: 1150, w: larguraUtil, h: conteudo.y1 - 1150 }
    : { x: conteudo.x0, y: 330, w: 820, h: conteudo.y1 - 330 };
  const lista = vertical ? { x: P.x + 44, y: P.y + 18, passo: 66, tamanho: 34 } : { x: P.x + 44, y: P.y + 64, passo: 110, tamanho: 38 };
  const painel = Math.min(1, useMola(T.painel, 16));

  // Na regra final, o painel claro grande cobre a cena (radar e lista recuam atrás dele)
  const regra = interpolate(f, [T.regra - 8, T.regra + 14], [0, 1], { ...clamp, easing: EASE.suave });
  const painelRegra = useMola(T.regra - 6, 15);
  const xAncora = P.x + P.w;

  return (
    <Cena indice={I}>
      <div style={{ position: "absolute", left: conteudo.x0, top: conteudo.y0, width: larguraUtil, display: "flex" }}>
        <TituloCaixa ini={T.titulo} sobre="Entre uma onda e outra" titulo="Um *radar* contínuo" tamanho={vertical ? 64 : 70} />
      </div>

      <div style={{ position: "absolute", inset: 0, opacity: 1 - regra, scale: `${1 - 0.04 * regra}` }}>
        <div
          style={{
            position: "absolute",
            left: P.x,
            top: P.y,
            width: P.w,
            height: P.h,
            borderRadius: 26,
            background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
            boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
            opacity: painel,
            translate: `${(1 - painel) * -60}px 0px`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: COR.lima, transformOrigin: "50% 100%", scale: `1 ${prog(f, T.painel + 10, 20)}` }} />
        </div>

        <RadarGrande g={g} />

        {/* Conectores lista → sinal (só no horizontal: a lista fica ao lado do radar) */}
        {!vertical ? (
          <svg width={fmt.largura} height={fmt.altura} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {SINAIS.map((s, k) => {
              const t = T.sinais[k];
              const d = prog(f, t + 4, 16);
              if (d <= 0) {
                return null;
              }
              const y0 = lista.y + k * lista.passo + lista.tamanho * 0.85;
              const alvo = pos(g.cx, g.cy, s.raio * g.R, anguloSinal(k));
              const x1 = xAncora + (alvo.x - 18 - xAncora) * d;
              const y1 = y0 + (alvo.y - y0) * d;
              return (
                <g key={s.nome}>
                  <circle cx={xAncora} cy={y0} r={7} fill={COR.lima} stroke={COR.navy} strokeWidth={2} />
                  <line x1={xAncora} y1={y0} x2={x1} y2={y1} stroke={COR.lima} strokeWidth={3} strokeDasharray="10 8" />
                </g>
              );
            })}
          </svg>
        ) : null}

        <div style={{ position: "absolute", left: lista.x, top: lista.y, display: "flex", flexDirection: "column", gap: lista.passo - lista.tamanho * 1.7 }}>
          {SINAIS.map((s, k) => (
            <Item key={s.nome} k={k} tamanho={lista.tamanho} />
          ))}
        </div>
      </div>

      {/* Regra do documento, em destaque num painel claro */}
      {f >= T.regra - 8 ? (
        <div
          style={{
            position: "absolute",
            left: conteudo.x0,
            width: larguraUtil,
            top: vertical ? 470 : 330,
            height: vertical ? conteudo.y1 - 470 : conteudo.y1 - 330,
            boxSizing: "border-box",
            padding: vertical ? "0 48px" : "0 120px",
            borderRadius: 28,
            background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
            boxShadow: "0 40px 100px rgba(2,6,20,0.6)",
            opacity: Math.min(1, painelRegra * 1.4),
            translate: `0px ${(1 - Math.min(1, painelRegra)) * 70}px`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: vertical ? 40 : 26,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 12, background: COR.lima }} />
          <div
            style={{
              fontFamily: FONTE_TEXTO,
              fontWeight: 700,
              fontSize: vertical ? 28 : 24,
              letterSpacing: 7,
              textTransform: "uppercase",
              color: COR.douradoEscuro,
              opacity: prog(f, T.regra, 16),
            }}
          >
            Regra
          </div>
          <LinhaRegra ini={T.regra} texto="A pesquisa mede o quê." chave="quê" tamanho={vertical ? 68 : 84} />
          <LinhaRegra ini={T.regra2} texto="O grupo focal explica o porquê." chave="porquê" tamanho={vertical ? 68 : 84} />
        </div>
      ) : null}

      <Sfx em={T.sinais[0] - 2} som="tick" volume={0.12} />
      <Sfx em={T.regra - 6} som="impacto" volume={0.14} />
    </Cena>
  );
};
