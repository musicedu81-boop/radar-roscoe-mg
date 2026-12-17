import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 13 · estrategia-entrega (provisória: será substituída)
export const EstrategiaEntrega: React.FC = () => (
  <Cena indice={12}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>EstrategiaEntrega</Titulo>
    </div>
  </Cena>
);
