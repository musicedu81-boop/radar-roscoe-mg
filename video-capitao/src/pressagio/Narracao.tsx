import { Audio } from "@remotion/media";
import type { Caption } from "@remotion/captions";
import { createTikTokStyleCaptions } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO } from "./marca";
import narracao from "./narracao.json";
import { useFormato } from "./motion/formato";
import { CENAS, inicioLocal } from "./roteiro";

// Legenda da narração: páginas curtas, palavra falada em lima, sobre faixa navy translúcida.
// Fica na faixa da legenda do formato (motion/formato.ts).
const Legenda: React.FC<{ legendas: Caption[] }> = ({ legendas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, legenda } = useFormato();
  const agoraMs = (frame / fps) * 1000;
  const { pages } = useMemo(
    () =>
      createTikTokStyleCaptions({
        // Fim de frase fecha a página: a legenda nunca mistura duas frases
        captions: legendas.map((c) => (/[.?:!]$/.test(c.text.trim()) ? { ...c, pageBreakAfter: true } : c)),
        combineTokensWithinMilliseconds: 2600,
      }),
    [legendas],
  );
  const indice = pages.findIndex((p, i) => {
    const prox = pages[i + 1];
    const fim = Math.min(p.startMs + p.durationMs + 250, prox ? prox.startMs : Infinity);
    return agoraMs >= p.startMs && agoraMs < fim;
  });
  if (indice === -1) {
    return null;
  }
  const pagina = pages[indice];
  const f = frame - (pagina.startMs / 1000) * fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: legenda.centro,
          translate: `0px calc(-50% + ${interpolate(f, [0, 8], [14, 0], { ...clamp, easing: EASE.entrada })}px)`,
          opacity: interpolate(f, [0, 4], [0, 1], clamp),
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            maxWidth: vertical ? 940 : 1560,
            background: "rgba(11,21,48,0.93)",
            borderLeft: `8px solid ${COR.lima}`,
            borderRadius: 14,
            padding: "14px 34px",
            textAlign: "center",
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: vertical ? 46 : 38,
            lineHeight: 1.25,
            color: COR.branco,
            boxShadow: "0 12px 30px rgba(11,21,48,0.28)",
          }}
        >
          {pagina.tokens.map((t, k) => {
            const ativa = agoraMs >= t.fromMs && agoraMs < t.toMs;
            const dita = agoraMs >= t.fromMs;
            return (
              <span
                key={`${pagina.startMs}-${k}`}
                style={{ color: ativa ? COR.lima : dita ? COR.branco : "rgba(255,255,255,0.55)" }}
              >
                {t.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Voz e legenda de uma cena, dentro da mesma sequência da cena
export const Narracao: React.FC<{ indice: number }> = ({ indice }) => {
  const cena = narracao.cenas[indice];
  return (
    <Sequence name={`Narração · ${CENAS[indice].id}`} from={inicioLocal(indice)} layout="none">
      <Audio
        name={`Voz · ${CENAS[indice].id}`}
        src={staticFile(`pressagio/narracao/${cena.id}.wav`)}
        volume={1}
      />
      <Legenda legendas={cena.legendas as Caption[]} />
    </Sequence>
  );
};
