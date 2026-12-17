import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 8 · segmentacao (provisória: será substituída)
export const Segmentacao: React.FC = () => (
  <Cena indice={7}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Segmentacao</Titulo>
    </div>
  </Cena>
);
