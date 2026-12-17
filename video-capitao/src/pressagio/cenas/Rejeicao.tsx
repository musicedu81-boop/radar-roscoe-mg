import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 6 · rejeicao (provisória: será substituída)
export const Rejeicao: React.FC = () => (
  <Cena indice={5}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Rejeicao</Titulo>
    </div>
  </Cena>
);
