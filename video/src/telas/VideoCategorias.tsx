/** Vídeo da aba Categorias: as seções, editar, mudar a ordem e criar uma nova. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AberturaTela } from "./AberturaTela";
import { FimTela } from "./FimTela";
import { Passo } from "./Passo";

export const VideoCategorias = () => {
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
            icone="categorias"
            numero="3 de 6"
            serve="As seções do cardápio e a ordem em que aparecem."
            style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Categorias
          </AberturaTela>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        <TransitionSeries.Sequence name="Categorias" durationInFrames={3.4 * fps}>
          <Passo
            name="Categorias"
            etapa="Categorias"
            tela="telas/categorias/01-lista.jpg"
            entrada="celular"
            destaque={[14, 441, 347, 363]}
            destaqueEm={0.9}
            toque={[168, 550]}
            toqueEm={2.9}
          >
            Separe o cardápio em seções.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Editar" durationInFrames={3 * fps}>
          <Passo
            name="Editar"
            etapa="Editar"
            tela="telas/categorias/02-editar.jpg"
            anterior="telas/categorias/01-lista.jpg"
            entrada="esmaecer"
            destaque={[16, 507, 343, 94]}
            destaqueEm={0.6}
          >
            Mude o nome ou esconda por um tempo.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Mudar ordem" durationInFrames={2.1 * fps}>
          <Passo
            name="Mudar ordem"
            etapa="Mudar ordem"
            tela="telas/categorias/01-lista.jpg"
            anterior="telas/categorias/02-editar.jpg"
            entrada="esmaecer"
            toque={[134, 353]}
            toqueEm={1.5}
          >
            Quer outra ordem? “Mudar ordem”.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Arrastar" durationInFrames={2.2 * fps}>
          <Passo
            name="Arrastar"
            etapa="Arrastar"
            tela="telas/categorias/03-ordem.jpg"
            anterior="telas/categorias/01-lista.jpg"
            entrada="esmaecer"
            toque={[36, 556]}
            toqueEm={1.6}
            gesto="segurar"
          >
            Segure nos pontinhos e arraste.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Soltar" durationInFrames={2.6 * fps}>
          <Passo
            name="Soltar"
            etapa="Soltar"
            tela="telas/categorias/04-arrastando.jpg"
            anterior="telas/categorias/03-ordem.jpg"
            entrada="esmaecer"
            toque={[36, 636]}
            toqueEm={1.6}
            gesto="arrastar"
            arrastarDe={[36, 556]}
          >
            O cardápio segue essa ordem.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Nova categoria" durationInFrames={2.1 * fps}>
          <Passo
            name="Nova categoria"
            etapa="Nova categoria"
            tela="telas/categorias/01-lista.jpg"
            anterior="telas/categorias/04-arrastando.jpg"
            entrada="esmaecer"
            toque={[284, 353]}
            toqueEm={1.5}
          >
            Precisa de outra seção?
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Criar" durationInFrames={3 * fps}>
          <Passo
            name="Criar"
            etapa="Criar"
            tela="telas/categorias/05-nova.jpg"
            anterior="telas/categorias/01-lista.jpg"
            entrada="esmaecer"
            destaque={[14, 478, 347, 91]}
            destaqueEm={0.5}
            toque={[188, 728]}
            toqueEm={2.4}
          >
            Dê um nome e toque em criar.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Ver como fica" durationInFrames={3 * fps}>
          <Passo
            name="Ver como fica"
            etapa="Ver como fica"
            tela="telas/categorias/06-previa.jpg"
            anterior="telas/categorias/05-nova.jpg"
            entrada="esmaecer"
            destaque={[8, 124, 367, 48]}
            destaqueEm={0.6}
          >
            No cardápio, viram atalhos no topo.
          </Passo>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence name="Fim" durationInFrames={3.5 * fps}>
          <FimTela
            name="Fim"
            frase="O cliente acha tudo rapidinho."
            proximo="Dados da loja"
            style={{ backgroundColor: "#1A1410", justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Cardápio organizado.
          </FimTela>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
