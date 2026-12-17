import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 12 · plano-acao (provisória: será substituída)
export const PlanoAcao: React.FC = () => (
  <Cena indice={11}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>PlanoAcao</Titulo>
    </div>
  </Cena>
);
