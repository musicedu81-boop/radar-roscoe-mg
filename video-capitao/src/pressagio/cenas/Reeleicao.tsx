import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 14 · reeleicao (provisória: será substituída)
export const Reeleicao: React.FC = () => (
  <Cena indice={13}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Reeleicao</Titulo>
    </div>
  </Cena>
);
