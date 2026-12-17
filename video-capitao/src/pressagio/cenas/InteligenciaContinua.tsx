import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 15 · inteligencia-continua (provisória: será substituída)
export const InteligenciaContinua: React.FC = () => (
  <Cena indice={14}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>InteligenciaContinua</Titulo>
    </div>
  </Cena>
);
