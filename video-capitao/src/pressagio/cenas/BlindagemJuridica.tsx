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
    <Cartao3D ini={t} de={g.lado} style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div
          style={{
            width: 72,
            height: 72,
            flex: "none",
            borderRadius: 18,
            background: "rgba(126,211,33,0.12)",
            border: `2px solid ${COR.lima}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: `${0.6 + 0.4 * icone}`,
            opacity: icone,
          }}
        >
          <Icone nome={g.icone} tamanho={42} cor={COR.lima} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: vertical ? 34 : 38, lineHeight: 1.12, color: COR.tinta, textWrap: "balance" }}>{g.titulo}</div>
          {g.sub ? <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: vertical ? 26 : 28, lineHeight: 1.25, color: COR.tintaSuave, textWrap: "balance" }}>{g.sub}</div> : null}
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
        gap: 20,
        padding: "14px 34px 14px 14px",
        borderRadius: 999,
        background: "linear-gradient(160deg, rgba(26,42,74,0.96), rgba(11,21,48,0.96))",
        border: `3px solid ${COR.lima}`,
        boxShadow: `0 20px 50px rgba(2,6,20,0.55), 0 0 ${20 + 50 * brilho}px rgba(126,211,33,${0.25 + 0.4 * brilho})`,
        scale: `${interpolate(bate, [0, 1], [1.5, 1])}`,
        opacity: Math.min(1, bate * 1.6),
      }}
    >
      <div style={{ width: 58, height: 58, borderRadius: "50%", background: COR.lima, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <Icone nome="check" tamanho={36} cor={COR.navyProfundo} />
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 34, color: COR.tinta, whiteSpace: "nowrap" }}>Validação jurídica eleitoral</div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 28, color: COR.tintaSuave, whiteSpace: "nowrap" }}>antes de ir a campo</div>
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

  // Garantias: duas colunas em volta do escudo (horizontal) ou grade 2 x 2 abaixo dele (vertical)
  const cartoes = [0, 1, 2, 3].map((k) => ({ left: k % 2 === 0 ? conteudo.x0 : conteudo.x1 - 540, top: k < 2 ? 372 : 600, width: 540 }));

  return (
    <Cena indice={I}>
      <Palco3D camera={{ posicao: [0, 0.5, dolly], alvo: [0, 0, 0], fov: 40 }}>
        <Escudo3D
          quadro={f}
          entrada={entrada}
          giro={giro}
          inclina={-0.06}
          posicao={vertical ? [0, 1.18, 0] : [0, -0.12, 0]}
          escala={vertical ? 0.56 : 0.9}
          nos={nos}
          validado={validado}
          onda={onda}
        />
      </Palco3D>

      <div style={{ position: "absolute", left: conteudo.x0, top: conteudo.y0, width: larguraUtil, display: "flex" }}>
        <TituloCaixa ini={T.titulo} sobre="Conformidade" titulo="Dentro da lei desde o primeiro *dia*" tamanho={vertical ? 60 : 70} />
      </div>

      {vertical ? (
        <div style={{ position: "absolute", left: conteudo.x0, top: 962, width: larguraUtil, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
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

      <div style={{ position: "absolute", left: 0, width: fmt.largura, top: vertical ? 1352 : 786, display: "flex", justifyContent: "center" }}>
        <div style={{ scale: vertical ? "0.9" : "1" }}>
          <Selo />
        </div>
      </div>

      <Sfx em={T.garantias[0] - 2} som="swoosh" volume={0.12} />
      <Sfx em={T.selo} som="impacto" volume={0.18} />
    </Cena>
  );
};
