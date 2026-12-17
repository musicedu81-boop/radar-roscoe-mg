import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { clamp, COR } from "../marca";
import { useFormato } from "./formato";

// Grão de filme leve (mesma textura do planejamento), deslocado a cada quadro
const LADRILHO = 512;
export const Grao: React.FC<{ opacidade?: number }> = ({ opacidade = 0.07 }) => {
  const frame = useCurrentFrame();
  const x = Math.floor(random(`grao-x-${frame}`) * LADRILHO);
  const y = Math.floor(random(`grao-y-${frame}`) * LADRILHO);
  return (
    <AbsoluteFill style={{ opacity: opacidade, mixBlendMode: "overlay", pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -x, top: -y, width: LADRILHO * 5, display: "flex", flexWrap: "wrap" }}>
        {Array.from({ length: 15 }, (_, i) => (
          <Img key={i} src={staticFile("apresentacao/grao.png")} style={{ width: LADRILHO, height: LADRILHO, display: "block" }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Piso de grade dourada em perspectiva que corre devagar em direção à câmera
const Grade: React.FC<{ opacidade: number }> = ({ opacidade }) => {
  const frame = useCurrentFrame();
  const passo = 110;
  const desloca = (frame * 0.9) % passo;
  return (
    <AbsoluteFill style={{ perspective: 1000, perspectiveOrigin: "50% 20%", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: "-50%",
          width: "200%",
          top: "58%",
          height: "120%",
          transformOrigin: "50% 0%",
          transform: "rotateX(78deg)",
          backgroundImage: `linear-gradient(rgba(201,183,126,0.55) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(201,183,126,0.55) 1.5px, transparent 1.5px)`,
          backgroundSize: `${passo}px ${passo}px`,
          backgroundPosition: `0px ${desloca}px`,
          opacity: opacidade,
          maskImage: "linear-gradient(180deg, transparent 0%, black 30%, black 55%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 30%, black 55%, transparent 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// Radar da marca (o "360"): anéis concêntricos e feixe girando, bem discreto no fundo
export const Radar: React.FC<{ x?: number; y?: number; raio?: number; opacidade?: number; velocidade?: number }> = ({
  x = 1560,
  y = 300,
  raio = 520,
  opacidade = 1,
  velocidade = 0.6,
}) => {
  const frame = useCurrentFrame();
  const angulo = frame * velocidade;
  return (
    <div style={{ position: "absolute", left: x - raio, top: y - raio, width: raio * 2, height: raio * 2, opacity: opacidade, pointerEvents: "none" }}>
      <svg viewBox="-100 -100 200 200" width={raio * 2} height={raio * 2} style={{ position: "absolute", inset: 0 }}>
        {[24, 48, 72, 96].map((r) => (
          <circle key={r} r={r} fill="none" stroke={COR.douradoClaro} strokeOpacity={0.16} strokeWidth={0.35} />
        ))}
        <path d="M-100 0H100M0 -100V100" stroke={COR.douradoClaro} strokeOpacity={0.1} strokeWidth={0.3} />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `conic-gradient(from ${angulo}deg, rgba(126,211,33,0.22) 0deg, rgba(126,211,33,0.0) 50deg, transparent 360deg)`,
          maskImage: "radial-gradient(circle, black 0%, black 68%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(circle, black 0%, black 68%, transparent 70%)",
        }}
      />
    </div>
  );
};

// Fundo padrão das cenas de motion: degradê navy, grade dourada em perspectiva, radar,
// faixa de luz, vinheta e grão. Nunca fundo claro.
export const Fundo: React.FC<{ grade?: boolean; radar?: boolean }> = ({ grade = true, radar = true }) => {
  const frame = useCurrentFrame();
  const { vertical } = useFormato();
  const luz = interpolate(frame % 300, [0, 300], [-40, 140], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 28% 22%, #24375E 0%, ${COR.navy} 34%, ${COR.navyProfundo} 72%, ${COR.noite} 100%)`,
        overflow: "hidden",
      }}
    >
      {grade ? <Grade opacidade={0.22} /> : null}
      {radar ? vertical ? <Radar x={900} y={420} raio={560} /> : <Radar /> : null}
      <AbsoluteFill
        style={{
          background: `linear-gradient(110deg, transparent ${luz - 12}%, rgba(255,255,255,0.045) ${luz}%, transparent ${luz + 12}%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(4,8,22,0.6) 100%)" }} />
      <Grao opacidade={0.08} />
    </AbsoluteFill>
  );
};
