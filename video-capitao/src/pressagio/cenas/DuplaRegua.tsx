import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 4 · dupla-regua (provisória: será substituída)
export const DuplaRegua: React.FC = () => (
  <Cena indice={3}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>DuplaRegua</Titulo>
    </div>
  </Cena>
);
