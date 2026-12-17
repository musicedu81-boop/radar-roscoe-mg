import { Audio } from "@remotion/media";
import { fade } from "@remotion/transitions/fade";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { COMPONENTES } from "./cenas";
import { COMPASSO, COR } from "./marca";
import { Moldura } from "./motion/Moldura";
import { Narracao } from "./Narracao";
import { CENAS, duracaoDaSequencia, frasesDaCena, inicioDaCena, TRANSICAO } from "./roteiro";

// Trilha com ducking: baixa enquanto a narração fala e sobe nos respiros
const useVolumeDaTrilha = (duracao: number) =>
  useMemo(() => {
    const fala = new Uint8Array(duracao);
    CENAS.forEach((_, i) => {
      for (const fr of frasesDaCena(i)) {
        const a = Math.max(0, inicioDaCena(i) + fr.inicio - 6);
        const b = Math.min(duracao, inicioDaCena(i) + fr.fim + 10);
        fala.fill(1, a, b);
      }
    });
    const vol = new Float32Array(duracao);
    let atual = 0.42;
    for (let q = 0; q < duracao; q++) {
      const alvo = fala[q] ? 0.13 : 0.42;
      atual += (alvo - atual) * (alvo < atual ? 0.25 : 0.06);
      vol[q] = atual;
    }
    return vol;
  }, [duracao]);

// Apresentação em motion da pesquisa Presságio 360 (16:9): 17 cenas no estilo do planejamento
// (fundo navy, tipografia grande, 3D, HUD), corte suave de 400 ms, sem glitch
export const Pesquisa: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const volume = useVolumeDaTrilha(durationInFrames);
  const itens = CENAS.flatMap((cena, i) => {
    const Componente = COMPONENTES[i];
    const sequencia = (
      <TransitionSeries.Sequence key={cena.id} name={`${String(i + 1).padStart(2, "0")} · ${cena.id}`} durationInFrames={duracaoDaSequencia(i)} premountFor={fps}>
        <Componente />
        <Narracao indice={i} />
      </TransitionSeries.Sequence>
    );
    return i === 0
      ? [sequencia]
      : [
          <TransitionSeries.Transition key={`fade-${cena.id}`} presentation={fade()} timing={linearTiming({ durationInFrames: TRANSICAO })} />,
          sequencia,
        ];
  });
  return (
    <AbsoluteFill style={{ backgroundColor: COR.navyProfundo }}>
      <TransitionSeries>{itens}</TransitionSeries>
      <Moldura />
      <Audio
        name="Trilha"
        src={staticFile("pressagio/trilha.wav")}
        volume={(f) =>
          (volume[Math.min(f, durationInFrames - 1)] ?? 0.42) *
          interpolate(f, [durationInFrames - 45, durationInFrames - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        }
      />
      {CENAS.slice(1).map((cena, k) => (
        <Sequence key={cena.id} name={`Swoosh · ${cena.id}`} from={inicioDaCena(k + 1) - TRANSICAO / 2 - 2} durationInFrames={COMPASSO} premountFor={fps}>
          <Audio src={staticFile("apresentacao/sfx-swoosh.wav")} volume={0.16} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
