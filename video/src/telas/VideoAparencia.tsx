/** Vídeo da aba Aparência: estilo, cores, jeito de pedir e salvar. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AberturaTela } from "./AberturaTela";
import { FimTela } from "./FimTela";
import { Passo } from "./Passo";

export const VideoAparencia = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F4B41A",
        backgroundImage: "radial-gradient(circle at 50% 38%, #FFCB45 0%, #F4B41A 55%, #E9A70E 100%)",
      }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence name="Abertura" durationInFrames={2.5 * fps}>
          <AberturaTela
            name="Abertura"
            icone="aparencia"
            numero="5 de 6"
            serve="Estilo, cores e o jeito do cliente pedir."
            style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Aparência
          </AberturaTela>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        <TransitionSeries.Sequence name="Estilo" durationInFrames={3.2 * fps}>
          <Passo
            name="Estilo"
            etapa="Estilo"
            tela="telas/aparencia/01-estilo.jpg"
            entrada="celular"
            destaque={[32, 174, 311, 118]}
            destaqueEm={0.9}
            toque={[265, 233]}
            toqueEm={2.6}
          >
            Vibrante ou Elegante: escolha o visual.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Elegante" durationInFrames={2.2 * fps}>
          <Passo
            name="Elegante"
            etapa="Elegante"
            tela="telas/aparencia/02-elegante.jpg"
            anterior="telas/aparencia/01-estilo.jpg"
            entrada="corte"
            toque={[283, 724]}
            toqueEm={1.6}
          >
            Escolheu? Veja antes de salvar.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Prévia elegante" durationInFrames={2.8 * fps}>
          <Passo
            name="Prévia elegante"
            etapa="Ver como fica"
            tela="telas/aparencia/03-previa-elegante.jpg"
            anterior="telas/aparencia/02-elegante.jpg"
            entrada="esmaecer"
          >
            Fundo claro e letras finas.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Cores" durationInFrames={3 * fps}>
          <Passo
            name="Cores"
            etapa="Cores"
            tela="telas/aparencia/04-cores.jpg"
            anterior="telas/aparencia/03-previa-elegante.jpg"
            entrada="esmaecer"
            destaque={[30, 126, 315, 148]}
            destaqueEm={0.5}
            toque={[104, 200]}
            toqueEm={2.4}
          >
            Toque na cor. Sem código nenhum.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Cor escolhida" durationInFrames={2.1 * fps}>
          <Passo
            name="Cor escolhida"
            etapa="Azul-marinho"
            tela="telas/aparencia/05-cor-escolhida.jpg"
            anterior="telas/aparencia/04-cores.jpg"
            entrada="corte"
            toque={[283, 724]}
            toqueEm={1.5}
          >
            Escolheu a cor? Veja como fica.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Prévia da cor" durationInFrames={2.8 * fps}>
          <Passo
            name="Prévia da cor"
            etapa="Ver como fica"
            tela="telas/aparencia/06-previa-cor.jpg"
            anterior="telas/aparencia/05-cor-escolhida.jpg"
            entrada="esmaecer"
          >
            O cardápio todo muda de cor.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Jeito de pedir" durationInFrames={3.4 * fps}>
          <Passo
            name="Jeito de pedir"
            etapa="Jeito de pedir"
            tela="telas/aparencia/07-modo.jpg"
            anterior="telas/aparencia/06-previa-cor.jpg"
            entrada="esmaecer"
            destaque={[32, 295, 311, 220]}
            destaqueEm={0.5}
            toque={[118, 556]}
            toqueEm={2.8}
          >
            Carrinho ou direto no WhatsApp.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Salvo" durationInFrames={2.6 * fps}>
          <Passo
            name="Salvo"
            etapa="Salvo"
            tela="telas/aparencia/08-salvo.jpg"
            anterior="telas/aparencia/07-modo.jpg"
            entrada="corte"
            destaque={[18, 16, 341, 41]}
            destaqueEm={0.2}
            aviso
          >
            Salvou, mudou na hora.
          </Passo>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence name="Fim" durationInFrames={3.5 * fps}>
          <FimTela
            name="Fim"
            frase="Estilo, cores e o jeito de pedir."
            proximo="Mensagens e textos"
            style={{ backgroundColor: "#1A1410", justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            A cara da sua loja.
          </FimTela>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
