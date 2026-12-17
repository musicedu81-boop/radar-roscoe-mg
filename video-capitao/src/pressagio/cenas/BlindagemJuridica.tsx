import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 16 · blindagem-juridica (provisória: será substituída)
export const BlindagemJuridica: React.FC = () => (
  <Cena indice={15}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>BlindagemJuridica</Titulo>
    </div>
  </Cena>
);
