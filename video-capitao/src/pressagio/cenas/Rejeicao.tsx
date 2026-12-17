import React from "react";
import { interpolate, spring } from "remotion";
import { clamp, COR, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Etiqueta, Icone, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 6 · Rejeição. Uma costura dourada se abre no meio do palco e dela saem dois cartões:
// "Por desempenho" (recuperável, é o alvo: lima, curva que sobe, mira que trava) e "De lado"
// (pouco recuperável: recua no espaço, linha reta em alerta discreto). O primeiro ganha peso.
const INDICE = 5;
const { p } = cena(INDICE);

const M = {
  titulo: 0,
  costura: 15,
  c1: p("desempenho") - 10,
  recuperavel: p("recuperável") - 6,
  curva: p("recuperável") - 14,
  alvo: p("alvo") - 6,
  c2: p("Rejeição", 1) - 4,
  pouco: p("lado") - 6,
  respeito: p("respeito") - 6,
  peso: p("confronto") + 6, // o segundo recua mais, o primeiro brilha
};

type Caixa = { x: number; y: number; w: number; h: number };
type Layout = { c1: Caixa; c2: Caixa; costura: { x: number; y: number; comp: number; horizontal: boolean }; escala: number };

const layout = (F: Formato): Layout => {
  const { x0, x1, y1 } = F.conteudo;
  if (F.vertical) {
    return {
      c1: { x: x0, y: 520, w: x1 - x0, h: 500 },
      c2: { x: x0 + 40, y: 1080, w: x1 - x0 - 80, h: 340 },
      costura: { x: x0, y: 1050, comp: x1 - x0, horizontal: true },
      escala: 1,
    };
  }
  return {
    c1: { x: x0 + 24, y: 350, w: 900, h: y1 - 350 - 10 },
    c2: { x: 1110, y: 380, w: x1 - 1110, h: y1 - 380 - 40 },
    costura: { x: 1068, y: 340, comp: y1 - 340, horizontal: false },
    escala: 1,
  };
};

// Curva de recuperação (estrutura, sem valor): cai, encontra o fundo e sobe com seta
const Curva: React.FC<{ w: number; h: number; ini: number }> = ({ w, h, ini }) => {
  const f = useF();
  const d = prog(f, ini, 34);
  const ponta = prog(f, ini + 26, 10);
  const caminho = `M 8 ${h * 0.32} C ${w * 0.22} ${h * 0.3}, ${w * 0.26} ${h * 0.9}, ${w * 0.42} ${h * 0.88} S ${w * 0.7} ${h * 0.5}, ${w - 26} ${h * 0.1}`;
  return (
    <svg width={w} height={h} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id="rej-curva" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={COR.alerta} stopOpacity={0.8} />
          <stop offset="0.45" stopColor={COR.dourado} />
          <stop offset="1" stopColor={COR.lima} />
        </linearGradient>
      </defs>
      <line x1={0} x2={w} y1={h * 0.98} y2={h * 0.98} stroke="rgba(26,42,74,0.14)" strokeWidth={2} />
      <path
        d={caminho}
        fill="none"
        stroke="url(#rej-curva)"
        strokeWidth={8}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - d}
        style={{ filter: "drop-shadow(0 4px 8px rgba(11,21,48,0.15))" }}
      />
      <g transform={`translate(${w - 26} ${h * 0.1}) rotate(-38)`} opacity={ponta}>
        <path d="M -22 -16 L 6 0 L -22 16" fill="none" stroke={COR.lima} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

// Mira que trava em "alvo": anéis que se fecham sobre o ícone
const Mira: React.FC<{ ini: number; tamanho: number }> = ({ ini, tamanho }) => {
  const f = useF();
  const trava = prog(f, ini, 16);
  const pulso = interpolate(f, [ini + 10, ini + 40], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width: tamanho, height: tamanho, flex: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `3px solid ${COR.lima}`,
          scale: `${2.4 - 1.4 * trava}`,
          opacity: trava * (1 - pulso * 0.2),
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `2px solid ${COR.lima}`,
          scale: `${1 + pulso * 0.9}`,
          opacity: (1 - pulso) * trava,
        }}
      />
      <div style={{ position: "absolute", inset: tamanho * 0.14, opacity: trava }}>
        <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: COR.lima, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icone nome="alvo" tamanho={tamanho * 0.5} cor={COR.navy} />
        </div>
      </div>
    </div>
  );
};

export const Rejeicao: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const L = layout(F);
  const V = F.vertical;

  const costura = prog(f, M.costura, 22);
  const m1 = spring({ frame: f - M.c1, fps: 30, config: { damping: 15, mass: 0.9, stiffness: 120 } });
  const m2 = spring({ frame: f - M.c2, fps: 30, config: { damping: 15, mass: 0.9, stiffness: 120 } });
  const peso = prog(f, M.peso, 30);
  const brilho = prog(f, M.alvo, 20);
  const deriva = Math.sin(f / 60);

  // Cartão 1 sai da costura para a esquerda (ou para cima no vertical) e vira de frente
  const sai = (m: number, dir: number) =>
    V ? `translateY(${(1 - m) * 180 * dir}px)` : `translateX(${(1 - m) * 260 * dir}px)`;
  const t1 = `${sai(m1, 1)} ${V ? `rotateX(${(1 - m1) * -40 + deriva * 1.5}deg)` : `rotateY(${(1 - m1) * 50 + 2 + deriva * 1.2}deg)`} translateZ(${(1 - m1) * -200}px)`;
  const t2 = `${sai(m2, -1)} ${V ? `rotateX(${(1 - m2) * 40 + 10 + 4 * peso}deg)` : `rotateY(${(1 - m2) * -50 - 14 - 6 * peso + deriva}deg)`} translateZ(${(1 - m2) * -200 - 120 - 80 * peso}px)`;

  const cartao = (c: Caixa): React.CSSProperties => ({
    position: "absolute",
    left: c.x,
    top: c.y,
    width: c.w,
    height: c.h,
    boxSizing: "border-box",
    borderRadius: 26,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  });
  const t = (ini: number, d = 0) => prog(f, ini + d, 16);

  return (
    <Cena indice={INDICE}>
      <div style={{ position: "absolute", inset: 0, perspective: 1800, perspectiveOrigin: V ? "50% 52%" : "50% 55%" }}>
        {/* Costura dourada no meio */}
        <div
          style={{
            position: "absolute",
            left: L.costura.horizontal ? L.costura.x + (L.costura.comp * (1 - costura)) / 2 : L.costura.x - 1.5,
            top: L.costura.horizontal ? L.costura.y - 1.5 : L.costura.y + (L.costura.comp * (1 - costura)) / 2,
            width: L.costura.horizontal ? L.costura.comp * costura : 3,
            height: L.costura.horizontal ? 3 : L.costura.comp * costura,
            background: L.costura.horizontal
              ? `linear-gradient(90deg, transparent, ${COR.douradoClaro}, transparent)`
              : `linear-gradient(180deg, transparent, ${COR.douradoClaro}, transparent)`,
            boxShadow: `0 0 24px rgba(201,183,126,0.6)`,
            opacity: 0.85 - 0.45 * peso,
          }}
        />

        {/* Cartão 2: de lado, pouco recuperável (atrás) */}
        <div
          style={{
            ...cartao(L.c2),
            padding: V ? "34px 40px" : "40px 44px",
            gap: V ? 12 : 16,
            background: `linear-gradient(160deg, ${COR.papel}, ${COR.nota})`,
            border: "2px solid rgba(224,121,91,0.45)",
            boxShadow: "0 30px 60px rgba(2,6,20,0.5)",
            opacity: Math.min(1, m2),
            transform: t2,
            transformOrigin: V ? "50% 0%" : "0% 50%",

          }}
        >
          <Etiqueta ini={M.pouco} variante="alerta" tamanho={22}>
            Pouco recuperável
          </Etiqueta>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: V ? 64 : 68, color: COR.suave, lineHeight: 1.02, opacity: t(M.c2, 6) }}>
            De lado
          </div>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 30, color: COR.suave, opacity: t(M.c2, 10) }}>
            Já apoia outro grupo
          </div>
          {/* Linha reta: não muda com a entrega */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", minHeight: V ? 0 : 60 }}>
            <div
              style={{
                width: `${prog(f, M.pouco, 26) * 100}%`,
                height: 4,
                background: `repeating-linear-gradient(90deg, rgba(224,121,91,0.7) 0 18px, transparent 18px 30px)`,
              }}
            />
          </div>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: V ? 38 : 42,
              color: COR.texto,
              opacity: t(M.respeito),
              translate: `0px ${(1 - t(M.respeito)) * 20}px`,
            }}
          >
            Respeito, sem confronto.
          </div>
        </div>

        {/* Cartão 1: por desempenho, recuperável, é o alvo */}
        <div
          style={{
            ...cartao(L.c1),
            padding: V ? "38px 44px" : "44px 52px",
            gap: 14,
            background: COR.branco,
            border: `${2 + 2 * brilho}px solid ${brilho > 0.01 ? `rgba(126,211,33,${0.4 + 0.6 * brilho})` : COR.borda}`,
            boxShadow: `0 34px 70px rgba(2,6,20,0.55), 0 0 ${60 * brilho}px rgba(126,211,33,${0.4 * brilho})`,
            opacity: Math.min(1, m1),
            transform: t1,
            transformOrigin: V ? "50% 100%" : "100% 50%",
          }}
        >
          <Etiqueta ini={M.recuperavel} variante="lima" tamanho={24}>
            Recuperável
          </Etiqueta>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: V ? 76 : 84,
              letterSpacing: -1.5,
              color: COR.navy,
              lineHeight: 1.0,
              opacity: t(M.c1, 6),
              translate: `0px ${(1 - t(M.c1, 6)) * 28}px`,
            }}
          >
            Por desempenho
          </div>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 30, color: COR.suave, opacity: t(M.c1, 12) }}>
            Muda de opinião se a gestão melhorar
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", minHeight: 0 }}>
            <Curva w={L.c1.w - (V ? 88 : 104)} h={V ? 100 : 112} ini={M.curva} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Mira ini={M.alvo} tamanho={V ? 70 : 78} />
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontWeight: 800,
                fontSize: V ? 56 : 62,
                color: COR.navy,
                opacity: t(M.alvo, 2),
                translate: `${(1 - t(M.alvo, 2)) * -20}px 0px`,
              }}
            >
              É o alvo
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", left: F.margem, top: F.conteudo.y0, maxWidth: F.conteudo.x1 - F.margem }}>
        <TituloCaixa
          ini={M.titulo}
          sobre="Quem rejeita e por quê"
          titulo="Dois tipos de *rejeição*"
          tamanho={V ? 70 : 66}
          largura={V ? 900 : undefined}
        />
      </div>

      <Sfx em={M.c1} som="swoosh" volume={0.16} />
      <Sfx em={M.alvo} som="impacto" volume={0.14} />
      <Sfx em={M.c2} som="swoosh" volume={0.14} />
    </Cena>
  );
};

