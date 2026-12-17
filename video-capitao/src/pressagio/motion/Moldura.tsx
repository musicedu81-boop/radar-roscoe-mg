import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { CENAS, inicioDaCena } from "../roteiro";
import { Logo } from "../ui";
import { useFormato } from "./formato";

// HUD fixo das cenas de conteúdo (some na abertura e no fechamento): assinatura e marca no
// topo; número e nome da seção e barra de progresso lima na base.
export const Moldura: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { vertical, margem: MARGEM, hudBase } = useFormato();
  const entra = inicioDaCena(1);
  const fimConteudo = durationInFrames - 128; // fechamento sem HUD (sai com o mergulho no radar da cena 17)
  const visivel =
    interpolate(frame, [entra - 4, entra + 14], [0, 1], { ...clamp, easing: EASE.entrada }) *
    interpolate(frame, [fimConteudo - 14, fimConteudo + 2], [1, 0], clamp);
  if (visivel <= 0) {
    return null;
  }
  const atual = CENAS.reduce((acc, _, i) => (frame >= inicioDaCena(i) ? i : acc), 0);
  const fAtual = frame - inicioDaCena(atual);
  const troca = interpolate(fAtual, [0, 12], [0, 1], { ...clamp, easing: EASE.entrada });
  const progresso = frame / durationInFrames;
  return (
    <AbsoluteFill style={{ opacity: visivel, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: MARGEM, top: vertical ? 92 : 40, display: "flex", alignItems: "center", gap: 16, translate: `0px ${(1 - visivel) * -24}px` }}>
        <div style={{ width: 6, height: 44, background: COR.lima, borderRadius: 3 }} />
        <div>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: COR.tinta, lineHeight: 1 }}>
            {vertical ? "PLANO DE PESQUISAS" : "PLANO ESTRATÉGICO DE PESQUISAS"}
          </div>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 17, letterSpacing: 2.5, color: COR.tintaSuave, marginTop: 7 }}>
            {vertical ? "TIMÓTEO, MG · 2027" : "TIMÓTEO, MG · JAN 2027 A JAN 2028"}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", right: MARGEM, top: vertical ? 86 : 34, display: "flex", alignItems: "center", gap: 14, translate: `0px ${(1 - visivel) * -24}px` }}>
        <Logo cor={COR.tinta} acento={COR.douradoClaro} tamanho={44} />
        <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 26, letterSpacing: 1, color: COR.tinta }}>
          PRESSÁGIO <span style={{ fontWeight: 400, color: COR.douradoClaro }}>360</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: MARGEM,
          right: MARGEM,
          top: hudBase + (vertical ? 40 : 6),
          display: "flex",
          alignItems: "baseline",
          gap: 14,
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: 22,
          letterSpacing: 3,
        }}
      >
        <span style={{ color: COR.lima }}>{String(atual + 1).padStart(2, "0")}</span>
        <span style={{ color: COR.tintaSuave }}>/ {String(CENAS.length).padStart(2, "0")}</span>
        <span style={{ color: COR.tinta, opacity: troca, translate: `${(1 - troca) * 16}px 0px` }}>{CENAS[atual].titulo.toUpperCase()}</span>
        <span style={{ display: vertical ? "none" : undefined, marginLeft: "auto", fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 16, letterSpacing: 2, color: COR.tintaSuave }}>
          DOCUMENTO DE TRABALHO · USO INTERNO
        </span>
      </div>
      <div style={{ position: "absolute", left: MARGEM, right: MARGEM, top: hudBase + (vertical ? 84 : 44), height: 4, background: "rgba(255,255,255,0.12)", borderRadius: 2 }}>
        <div style={{ width: `${progresso * 100}%`, height: "100%", background: COR.lima, borderRadius: 2 }} />
      </div>
    </AbsoluteFill>
  );
};
