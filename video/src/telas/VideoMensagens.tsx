/** Vídeo da aba Mensagens e textos: a mensagem do pedido e as perguntas. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AberturaTela } from "./AberturaTela";
import { FimTela } from "./FimTela";
import { Passo } from "./Passo";

export const VideoMensagens = () => {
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
            icone="mensagens"
            numero="6 de 6"
            serve="O que chega no seu WhatsApp e o que o cliente responde."
            style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Mensagens e textos
          </AberturaTela>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        <TransitionSeries.Sequence name="Mensagens" durationInFrames={3 * fps}>
          <Passo
            name="Mensagens"
            etapa="Mensagens"
            tela="telas/mensagens/01-intro.jpg"
            entrada="celular"
            destaque={[14, 14, 347, 209]}
            destaqueEm={0.9}
          >
            Você escreve, o cliente manda.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Fim da mensagem" durationInFrames={3.2 * fps}>
          <Passo
            name="Fim da mensagem"
            etapa="Fim da mensagem"
            tela="telas/mensagens/02-fim.jpg"
            anterior="telas/mensagens/01-intro.jpg"
            entrada="rolar"
            destaque={[30, 154, 315, 92]}
            destaqueEm={0.6}
            toque={[105, 350]}
            toqueEm={2.6}
          >
            Mude o começo e o fim da mensagem.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Nome do cliente" durationInFrames={2.8 * fps}>
          <Passo
            name="Nome do cliente"
            etapa="Nome do cliente"
            tela="telas/mensagens/03-chip.jpg"
            anterior="telas/mensagens/02-fim.jpg"
            entrada="esmaecer"
            destaque={[30, 43, 315, 92]}
            destaqueEm={0.4}
          >
            Um toque coloca o nome do cliente.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Exemplo" durationInFrames={3 * fps}>
          <Passo
            name="Exemplo"
            etapa="Exemplo"
            tela="telas/mensagens/04-balao.jpg"
            anterior="telas/mensagens/03-chip.jpg"
            entrada="rolar"
            destaque={[34, 18, 307, 412]}
            destaqueEm={0.6}
          >
            E mostra como chega no seu WhatsApp.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Perguntas" durationInFrames={2.8 * fps}>
          <Passo
            name="Perguntas"
            etapa="Perguntas"
            tela="telas/mensagens/05-perguntas.jpg"
            anterior="telas/mensagens/04-balao.jpg"
            entrada="rolar"
            toque={[188, 206]}
            toqueEm={2.2}
          >
            Mude as perguntas do pedido.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Campo aberto" durationInFrames={3.2 * fps}>
          <Passo
            name="Campo aberto"
            etapa="Nome do cliente"
            tela="telas/mensagens/06-campo-aberto.jpg"
            anterior="telas/mensagens/05-perguntas.jpg"
            entrada="esmaecer"
            destaque={[34, 58, 307, 569]}
            destaqueEm={0.5}
          >
            A pergunta, o texto de exemplo e como fica.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Salvar" durationInFrames={1.8 * fps}>
          <Passo
            name="Salvar"
            etapa="Salvar"
            tela="telas/mensagens/07-salvar.jpg"
            anterior="telas/mensagens/06-campo-aberto.jpg"
            entrada="corte"
            toque={[188, 728]}
            toqueEm={1.2}
          >
            Tudo certo? Toque em salvar.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Salvo" durationInFrames={2.6 * fps}>
          <Passo
            name="Salvo"
            etapa="Salvo"
            tela="telas/mensagens/08-salvo.jpg"
            anterior="telas/mensagens/07-salvar.jpg"
            entrada="corte"
            destaque={[32, 16, 312, 41]}
            destaqueEm={0.2}
            aviso
          >
            Já vale para os próximos pedidos.
          </Passo>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence name="Fim" durationInFrames={3.5 * fps}>
          <FimTela
            name="Fim"
            frase="O pedido chega do seu jeito, no seu WhatsApp."
            style={{ backgroundColor: "#1A1410", justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Com as suas palavras.
          </FimTela>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
