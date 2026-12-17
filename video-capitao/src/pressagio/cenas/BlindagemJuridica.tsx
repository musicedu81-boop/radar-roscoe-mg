import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cartao3D, Cena, Icone, NomeIcone, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { useFormato } from "../motion/formato";
import { Palco3D } from "../motion/Palco3D";
import { Escudo3D } from "./BlindagemJuridicaEscudo3D";

// Cena 16 · Blindagem jurídica (three.js). Escudo metálico navy com aro dourado e a marca em
// relevo, girando devagar no centro. As quatro garantias entram em volta, em sequência e na fala
// (dados internos, nenhum recurso público, contratação externa; LGPD e TSE no tempo musical), e
// cada uma acende um nó do anel de energia. Em "validação" o selo carimba embaixo e o aro pulsa lima.
const I = 15;
const c = cena(I);

const T = {
  titulo: 0,
  escudo: -4,
  garantias: [c.p("dados") - 6, c.p("nenhum") - 6, c.p("contratação") - 6, 135],
  selo: c.p("validação") - 8,
};

const GARANTIAS: { titulo: string; sub?: string; icone: NomeIcone; lado: "esquerda" | "direita" }[] = [
  { titulo: "Dados internos em 2027", sub: "Sem divulgar intenção de voto", icone: "cadeado", lado: "esquerda" },
  { titulo: "Nenhum recurso público", icone: "predio", lado: "direita" },
  { titulo: "Contratação externa", icone: "documento", lado: "esquerda" },
  { titulo: "LGPD e TSE em 2028", icone: "escudo", lado: "direita" },
];

const Garantia: React.FC<{ k: number; vertical: boolean }> = ({ k, vertical }) => {
  const f = useF();
  const g = GARANTIAS[k];
  const t = T.garantias[k];
  const icone = prog(f, t + 6, 16);
  if (f < t - 2) {
    return null;
  }
  return (
    <Cartao3D ini={t} de={g.lado} variante="claro" style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, minHeight: vertical ? 154 : 196 }}>
        <div
          style={{
            width: vertical ? 72 : 84,
            height: vertical ? 72 : 84,
            flex: "none",
            borderRadius: 18,
            background: COR.navy,
            border: `3px solid ${COR.lima}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: `${0.6 + 0.4 * icone}`,
            opacity: icone,
          }}
        >
          <Icone nome={g.icone} tamanho={vertical ? 42 : 48} cor={COR.lima} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: vertical ? 34 : 42, lineHeight: 1.12, color: COR.navy, textWrap: "balance" }}>{g.titulo}</div>
          {g.sub ? <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: vertical ? 26 : 28, lineHeight: 1.25, color: COR.suave, textWrap: "balance" }}>{g.sub}</div> : null}
        </div>
      </div>
    </Cartao3D>
  );
};

const Selo: React.FC = () => {
  const f = useF();
  const { fps } = useVideoConfig();
  const bate = spring({ frame: f - T.selo, fps, config: { damping: 11, stiffness: 190, mass: 0.7 } });
  const brilho = interpolate(f, [T.selo + 4, T.selo + 10, T.selo + 40], [0, 1, 0.25], clamp);
  if (f < T.selo) {
    return null;
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "12px 30px 12px 14px",
        borderRadius: 999,
        background: `linear-gradient(160deg, ${COR.branco}, ${COR.papel})`,
        border: `4px solid ${COR.lima}`,
        boxShadow: `0 20px 50px rgba(2,6,20,0.55), 0 0 ${20 + 50 * brilho}px rgba(126,211,33,${0.25 + 0.4 * brilho})`,
        scale: `${interpolate(bate, [0, 1], [1.5, 1])}`,
        opacity: Math.min(1, bate * 1.6),
      }}
    >
      <div style={{ width: 58, height: 58, borderRadius: "50%", background: COR.lima, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <Icone nome="check" tamanho={36} cor={COR.navy} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 30, lineHeight: 1.1, color: COR.navy, whiteSpace: "nowrap" }}>Validação jurídica eleitoral</div>
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 26, lineHeight: 1.25, color: COR.suave, whiteSpace: "nowrap" }}>antes de ir a campo</div>
      </div>
    </div>
  );
};

export const BlindagemJuridica: React.FC = () => {
  const f = useF();
  const fmt = useFormato();
  const { vertical, conteudo } = fmt;
  const larguraUtil = conteudo.x1 - conteudo.x0;

  const entrada = Math.min(1, useMola(T.escudo, 16));
  const giroEntrada = interpolate(f, [T.escudo, T.escudo + 40], [-2.4, 0], { ...clamp, easing: EASE.entrada });
  const giro = giroEntrada + interpolate(f, [0, 240], [-0.42, 0.42]);
  const nos = T.garantias.map((t) => prog(f, t + 4, 14));
  const validado = interpolate(f, [T.selo + 2, T.selo + 10, T.selo + 50], [0, 1, 0.35], clamp);
  const onda = interpolate(f, [T.selo + 2, T.selo + 32], [0, 1], { ...clamp, easing: EASE.entrada });
  const dolly = interpolate(f, [0, 240], [12.8, 11.8]);
  const medalhaoEntra = Math.min(1, useMola(T.escudo - 2, 15));
  const medalhao = vertical ? { cx: fmt.largura / 2, cy: 692, r: 205 } : { cx: fmt.largura / 2, cy: 568, r: 264 };

  // Garantias: duas colunas em volta do escudo (horizontal) ou grade 2 x 2 abaixo dele (vertical)
  const cartoes = [0, 1, 2, 3].map((k) => ({ left: k % 2 === 0 ? conteudo.x0 : conteudo.x1 - 540, top: k < 2 ? 330 : 610, width: 540 }));

  return (
    <Cena indice={I}>
      {vertical ? (
        <div
          style={{
            position: "absolute",
            left: conteudo.x0,
            top: 470,
            width: larguraUtil,
            height: 450,
            borderRadius: 28,
            background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
            boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
            opacity: medalhaoEntra,
            translate: `0px ${(1 - medalhaoEntra) * 60}px`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 12, background: COR.lima }} />
        </div>
      ) : null}
      {/* Medalhão claro atrás do escudo: o navy e o dourado do escudo saltam sobre o branco */}
      <div
        style={{
          position: "absolute",
          left: medalhao.cx - medalhao.r,
          top: medalhao.cy - medalhao.r,
          width: medalhao.r * 2,
          height: medalhao.r * 2,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COR.branco} 0%, ${COR.papel} 75%, #F1EEE2 100%)`,
          border: `4px solid ${COR.douradoEscuro}`,
          boxSizing: "border-box",
          boxShadow: `0 40px 90px rgba(2,6,20,0.6), 0 0 ${60 * validado}px rgba(126,211,33,${0.6 * validado})`,
          scale: `${0.7 + 0.3 * medalhaoEntra}`,
          opacity: medalhaoEntra,
        }}
      >
        <div style={{ position: "absolute", inset: 22, borderRadius: "50%", border: `2px dashed ${COR.douradoEscuro}`, opacity: 0.4, rotate: `${f * 0.15}deg` }} />
      </div>
      <Palco3D camera={{ posicao: [0, 0.5, dolly], alvo: [0, 0, 0], fov: 40 }}>
        <Escudo3D
          quadro={f}
          entrada={entrada}
          giro={giro}
          inclina={-0.06}
          posicao={vertical ? [0, 1.22, 0] : [0, -0.12, 0]}
          escala={vertical ? 0.52 : 0.9}
          nos={nos}
          validado={validado}
          onda={onda}
        />
      </Palco3D>

      <div style={{ position: "absolute", left: conteudo.x0, top: conteudo.y0, width: larguraUtil, display: "flex" }}>
        <TituloCaixa ini={T.titulo} sobre="Conformidade" titulo="Dentro da lei desde o primeiro *dia*" tamanho={vertical ? 60 : 70} />
      </div>

      {vertical ? (
        <div style={{ position: "absolute", left: conteudo.x0, top: 990, width: larguraUtil, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {GARANTIAS.map((g, k) => (
            <div key={g.titulo} style={{ display: "flex" }}>
              <Garantia k={k} vertical />
            </div>
          ))}
        </div>
      ) : (
        cartoes.map((p, k) => (
          <div key={k} style={{ position: "absolute", left: p.left, top: p.top, width: p.width, display: "flex" }}>
            <Garantia k={k} vertical={false} />
          </div>
        ))
      )}

      <div style={{ position: "absolute", left: 0, width: fmt.largura, top: vertical ? 880 : 772, display: "flex", justifyContent: "center" }}>
        <div>
          <Selo />
        </div>
      </div>

      <Sfx em={T.garantias[0] - 2} som="swoosh" volume={0.12} />
      <Sfx em={T.selo} som="impacto" volume={0.18} />
    </Cena>
  );
};
