/** Vídeo da aba Início: o link, o que falta, os números e o mapa do painel. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AberturaTela } from "./AberturaTela";
import { FimTela } from "./FimTela";
import { Passo } from "./Passo";

export const VideoInicio = () => {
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
            icone="inicio"
            numero="1 de 6"
            serve="Seu link, o que ainda falta e onde mudar cada coisa."
            style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Início
          </AberturaTela>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        <TransitionSeries.Sequence name="Seu link" durationInFrames={3.5 * fps}>
          <Passo
            name="Seu link"
            etapa="Seu link"
            tela="telas/inicio/01-topo.jpg"
            entrada="celular"
            destaque={[10, 296, 355, 411]}
            destaqueEm={0.9}
            toque={[188, 545]}
            toqueEm={2.9}
          >
            O endereço do seu cardápio, pronto para mandar.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Link copiado" durationInFrames={2.4 * fps}>
          <Passo
            name="Link copiado"
            etapa="Copiar link"
            tela="telas/inicio/02-copiado.jpg"
            anterior="telas/inicio/01-topo.jpg"
            entrada="esmaecer"
            destaque={[46, 16, 285, 41]}
            destaqueEm={0.3}
            aviso
          >
            Um toque e o link está copiado.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="O que falta" durationInFrames={3.4 * fps}>
          <Passo
            name="O que falta"
            etapa="O que falta"
            tela="telas/inicio/03-falta.jpg"
            anterior="telas/inicio/02-copiado.jpg"
            entrada="rolar"
            destaque={[34, 171, 307, 144]}
            destaqueEm={0.7}
            toque={[110, 281]}
            toqueEm={2.8}
          >
            Mostra o que falta e leva direto até lá.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Fazer" durationInFrames={2.4 * fps}>
          <Passo name="Fazer" etapa="Fazer" tela="telas/inicio/04-fazer.jpg" anterior="telas/inicio/03-falta.jpg" entrada="esmaecer">
            Tocou em “Fazer”? Abre a tela certa.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Números" durationInFrames={3.2 * fps}>
          <Passo
            name="Números"
            etapa="Seu cardápio agora"
            tela="telas/inicio/05-numeros.jpg"
            anterior="telas/inicio/04-fazer.jpg"
            entrada="esmaecer"
            destaque={[30, 86, 315, 114]}
            destaqueEm={0.5}
          >
            Quantos itens à venda, esgotados e em promoção.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Onde mudar" durationInFrames={3.4 * fps}>
          <Passo
            name="Onde mudar"
            etapa="Onde mudar"
            tela="telas/inicio/06-mapa.jpg"
            anterior="telas/inicio/05-numeros.jpg"
            entrada="rolar"
            destaque={[32, 112, 311, 472]}
            destaqueEm={0.7}
          >
            Não sabe onde fica? Está tudo aqui.
          </Passo>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence name="Fim" durationInFrames={3.5 * fps}>
          <FimTela
            name="Fim"
            frase="Seu link, o que falta e o resumo do dia."
            proximo="Itens"
            style={{ backgroundColor: "#1A1410", justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Tudo começa no Início.
          </FimTela>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
