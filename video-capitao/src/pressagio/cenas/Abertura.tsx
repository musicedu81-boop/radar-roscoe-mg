import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 1 · capa (provisória: será substituída)
export const Abertura: React.FC = () => (
  <Cena indice={0}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Abertura</Titulo>
    </div>
  </Cena>
);
