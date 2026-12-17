import { Composition } from "remotion";
import { Apresentacao } from "./apresentacao/Apresentacao";
import { ALTURA, FPS, LARGURA } from "./apresentacao/marca";
import { DURACAO_TOTAL } from "./apresentacao/roteiro";
import meta from "./data/video-meta.json";
import { VideoCapitao } from "./Main";
import { Pesquisa } from "./pressagio/Pesquisa";
import { DURACAO_TOTAL as DURACAO_PESQUISA } from "./pressagio/roteiro";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VideoCapitao"
        component={VideoCapitao}
        durationInFrames={Math.ceil((meta.durationInSeconds + meta.endHoldInSeconds) * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Apresentação em motion do Planejamento Estratégico (16:9) */}
      <Composition
        id="ApresentacaoPlano"
        component={Apresentacao}
        durationInFrames={DURACAO_TOTAL}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
      {/* Apresentação em motion da pesquisa Presságio 360 (16:9) */}
      <Composition
        id="PesquisaPressagio"
        component={Pesquisa}
        durationInFrames={DURACAO_PESQUISA}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* A mesma pesquisa em 9:16: as cenas recompõem o layout pelo formato */}
      <Composition
        id="PesquisaPressagioVertical"
        component={Pesquisa}
        durationInFrames={DURACAO_PESQUISA}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
