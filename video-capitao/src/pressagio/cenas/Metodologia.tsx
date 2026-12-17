import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 11 · metodologia (provisória: será substituída)
export const Metodologia: React.FC = () => (
  <Cena indice={10}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Metodologia</Titulo>
    </div>
  </Cena>
);
