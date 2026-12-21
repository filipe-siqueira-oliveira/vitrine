import "./fontes";
import { Composition, Folder } from "remotion";
import { Abertura } from "./cenas/Abertura";
import { Demonstracao } from "./cenas/Demonstracao";
import { Fechamento } from "./cenas/Fechamento";
import { VideoAparencia } from "./telas/VideoAparencia";
import { VideoCategorias } from "./telas/VideoCategorias";
import { VideoDados } from "./telas/VideoDados";
import { VideoInicio } from "./telas/VideoInicio";
import { VideoItens } from "./telas/VideoItens";
import { VideoMensagens } from "./telas/VideoMensagens";
import { VideoPainel } from "./VideoPainel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 3 s + 28,5 s + 4,5 s, menos as duas transições (12 e 18 quadros) */}
      <Composition
        id="PainelChapaDoTonho"
        component={VideoPainel}
        durationInFrames={1050}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="Telas-do-painel">
        {/* 2,5 s + passos + 3,5 s, menos as duas transições (12 e 18 quadros) */}
        <Composition id="Tela1-Inicio" component={VideoInicio} durationInFrames={699} fps={30} width={1080} height={1920} />
        <Composition id="Tela2-Itens" component={VideoItens} durationInFrames={1128} fps={30} width={1080} height={1920} />
        <Composition id="Tela3-Categorias" component={VideoCategorias} durationInFrames={792} fps={30} width={1080} height={1920} />
        <Composition id="Tela4-Dados-da-loja" component={VideoDados} durationInFrames={819} fps={30} width={1080} height={1920} />
        <Composition id="Tela5-Aparencia" component={VideoAparencia} durationInFrames={813} fps={30} width={1080} height={1920} />
        <Composition id="Tela6-Mensagens-e-textos" component={VideoMensagens} durationInFrames={822} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Cenas">
        <Composition
          id="Abertura"
          component={Abertura}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            style: {
              backgroundColor: "#F4B41A",
              backgroundImage: "radial-gradient(circle at 50% 38%, #FFCB45 0%, #F4B41A 55%, #E9A70E 100%)",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
            },
          }}
        />
        <Composition
          id="Demonstracao"
          component={Demonstracao}
          durationInFrames={855}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            style: {
              backgroundColor: "#F4B41A",
              backgroundImage: "radial-gradient(circle at 50% 38%, #FFCB45 0%, #F4B41A 55%, #E9A70E 100%)",
            },
          }}
        />
        <Composition
          id="Fechamento"
          component={Fechamento}
          durationInFrames={135}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            style: {
              backgroundColor: "#1A1410",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
            },
          }}
        />
      </Folder>
    </>
  );
};
