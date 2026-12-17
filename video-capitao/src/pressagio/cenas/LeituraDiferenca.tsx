import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 5 · leitura-diferenca (provisória: será substituída)
export const LeituraDiferenca: React.FC = () => (
  <Cena indice={4}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>LeituraDiferenca</Titulo>
    </div>
  </Cena>
);
