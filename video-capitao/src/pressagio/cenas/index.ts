import React from "react";
import { Abertura } from "./Abertura";
import { Cenario } from "./Cenario";
import { Escopo } from "./Escopo";
import { DuplaRegua } from "./DuplaRegua";
import { LeituraDiferenca } from "./LeituraDiferenca";
import { Rejeicao } from "./Rejeicao";
import { Metodo } from "./Metodo";
import { Segmentacao } from "./Segmentacao";
import { Calendario } from "./Calendario";
import { Questionario } from "./Questionario";
import { Metodologia } from "./Metodologia";
import { PlanoAcao } from "./PlanoAcao";
import { EstrategiaEntrega } from "./EstrategiaEntrega";
import { Reeleicao } from "./Reeleicao";
import { InteligenciaContinua } from "./InteligenciaContinua";
import { BlindagemJuridica } from "./BlindagemJuridica";
import { ProximosPassos } from "./ProximosPassos";

// Uma cena por página do documento, na ordem da narração
export const COMPONENTES: React.FC[] = [
  Abertura, Cenario, Escopo, DuplaRegua, LeituraDiferenca, Rejeicao, Metodo, Segmentacao, Calendario, Questionario, Metodologia, PlanoAcao, EstrategiaEntrega, Reeleicao, InteligenciaContinua, BlindagemJuridica, ProximosPassos,
];
