import React from "react";
import { Cena, Titulo } from "../motion/Elementos";

// Cena 17 · proximos-passos (provisória: será substituída)
export const ProximosPassos: React.FC = () => (
  <Cena indice={16}>
    <div style={{ position: "absolute", left: 96, top: 180 }}>
      <Titulo ini={0}>ProximosPassos</Titulo>
    </div>
  </Cena>
);
