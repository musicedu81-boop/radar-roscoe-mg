import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 3 · escopo (provisória: será substituída)
export const Escopo: React.FC = () => (
  <Cena indice={2}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Escopo</Titulo>
    </div>
  </Cena>
);
