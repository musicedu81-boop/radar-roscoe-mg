import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 7 · metodo (provisória: será substituída)
export const Metodo: React.FC = () => (
  <Cena indice={6}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>Metodo</Titulo>
    </div>
  </Cena>
);
