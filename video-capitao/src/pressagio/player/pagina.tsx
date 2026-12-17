import { Player } from "@remotion/player";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Pesquisa } from "../Pesquisa";
import { COR } from "../marca";
import { DURACAO_TOTAL } from "../roteiro";

// Página do HTML animado: a mesma composição do vídeo, tocando no navegador, em 16:9 ou 9:16.
// Gerada por scripts/html-animado-pesquisa.sh; abra com um servidor local (veja LEIA-ME.txt).
const Pagina: React.FC = () => {
  const [vertical, setVertical] = useState(false);
  const botao = (ativo: boolean): React.CSSProperties => ({
    padding: "10px 22px",
    borderRadius: 999,
    border: `2px solid ${ativo ? COR.lima : COR.vidroBorda}`,
    background: ativo ? COR.lima : "transparent",
    color: ativo ? COR.navyProfundo : COR.tinta,
    fontWeight: 700,
    fontSize: 15,
    letterSpacing: 2,
    cursor: "pointer",
  });
  return (
    <div style={{ minHeight: "100vh", background: COR.navyProfundo, color: COR.tinta, fontFamily: "DM Sans, sans-serif", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "28px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 22, letterSpacing: 2 }}>
          PRESSÁGIO <span style={{ fontWeight: 400, color: COR.douradoClaro }}>360</span> · Por que pesquisar em 2027
        </div>
        <button type="button" style={botao(!vertical)} onClick={() => setVertical(false)}>16:9</button>
        <button type="button" style={botao(vertical)} onClick={() => setVertical(true)}>9:16</button>
      </div>
      <Player
        key={vertical ? "v" : "h"}
        component={Pesquisa}
        durationInFrames={DURACAO_TOTAL}
        fps={30}
        compositionWidth={vertical ? 1080 : 1920}
        compositionHeight={vertical ? 1920 : 1080}
        controls
        acknowledgeRemotionLicense
        style={vertical ? { height: "82vh", aspectRatio: "9 / 16" } : { width: "min(96vw, 150vh)", aspectRatio: "16 / 9" }}
      />
    </div>
  );
};

createRoot(document.getElementById("raiz") as HTMLElement).render(<Pagina />);
