import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 10 · questionario (provisória: será substituída)
export const Questionario: React.FC = () => (
  <Cena indice={9}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Questionario</Titulo>
    </div>
  </Cena>
);
