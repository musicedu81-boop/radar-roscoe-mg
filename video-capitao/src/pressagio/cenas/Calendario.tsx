import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 9 · calendario (provisória: será substituída)
export const Calendario: React.FC = () => (
  <Cena indice={8}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Calendario</Titulo>
    </div>
  </Cena>
);
