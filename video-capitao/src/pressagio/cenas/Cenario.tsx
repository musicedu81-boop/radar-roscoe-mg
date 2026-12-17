import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 2 · cenario (provisória: será substituída)
export const Cenario: React.FC = () => (
  <Cena indice={1}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Cenario</Titulo>
    </div>
  </Cena>
);
