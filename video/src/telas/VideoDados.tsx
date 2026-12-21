/** Vídeo da aba Dados da loja: logo, sobre, WhatsApp, entrega, pagamento e salvar. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AberturaTela } from "./AberturaTela";
import { FimTela } from "./FimTela";
import { Passo } from "./Passo";

export const VideoDados = () => {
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
            icone="dados"
            numero="4 de 6"
            serve="Logo, horário, WhatsApp, entrega e pagamento."
            style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Dados da loja
          </AberturaTela>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        <TransitionSeries.Sequence name="Logo" durationInFrames={2.8 * fps}>
          <Passo
            name="Logo"
            etapa="Logo"
            tela="telas/dados/01-logo.jpg"
            entrada="celular"
            destaque={[16, 10, 343, 261]}
            destaqueEm={0.9}
          >
            Sua logo no topo do cardápio e na aba.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Sobre a loja" durationInFrames={3 * fps}>
          <Passo
            name="Sobre a loja"
            etapa="Sobre a loja"
            tela="telas/dados/02-sobre.jpg"
            anterior="telas/dados/01-logo.jpg"
            entrada="rolar"
            destaque={[30, 348, 315, 91]}
            destaqueEm={0.7}
          >
            Mudou o horário? É só escrever.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="WhatsApp" durationInFrames={2.6 * fps}>
          <Passo
            name="WhatsApp"
            etapa="WhatsApp"
            tela="telas/dados/03-whatsapp.jpg"
            anterior="telas/dados/02-sobre.jpg"
            entrada="rolar"
            destaque={[16, 10, 343, 215]}
            destaqueEm={0.6}
          >
            O número que recebe os pedidos.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Entrega" durationInFrames={3 * fps}>
          <Passo
            name="Entrega"
            etapa="Entrega e retirada"
            tela="telas/dados/04-entrega.jpg"
            anterior="telas/dados/03-whatsapp.jpg"
            entrada="rolar"
            destaque={[16, 10, 343, 424]}
            destaqueEm={0.6}
          >
            Taxa de entrega, retirada e dia da encomenda.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Pagamento" durationInFrames={3.2 * fps}>
          <Passo
            name="Pagamento"
            etapa="Pagamento"
            tela="telas/dados/05-pagamento.jpg"
            anterior="telas/dados/04-entrega.jpg"
            entrada="rolar"
            destaque={[16, 10, 343, 465]}
            destaqueEm={0.6}
            toque={[283, 652]}
            toqueEm={2.6}
          >
            Pix, dinheiro ou cartão: você escolhe.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Ver como fica" durationInFrames={3 * fps}>
          <Passo
            name="Ver como fica"
            etapa="Ver como fica"
            tela="telas/dados/06-previa-pedido.jpg"
            anterior="telas/dados/05-pagamento.jpg"
            entrada="esmaecer"
          >
            Veja como o cliente fecha o pedido.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Salvar" durationInFrames={2.1 * fps}>
          <Passo
            name="Salvar"
            etapa="Salvar"
            tela="telas/dados/07-salvar.jpg"
            anterior="telas/dados/06-previa-pedido.jpg"
            entrada="esmaecer"
            toque={[188, 728]}
            toqueEm={1.5}
          >
            Tudo certo? Toque em salvar.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Salvo" durationInFrames={2.6 * fps}>
          <Passo
            name="Salvo"
            etapa="Salvo"
            tela="telas/dados/08-salvo.jpg"
            anterior="telas/dados/07-salvar.jpg"
            entrada="corte"
            destaque={[47, 16, 282, 41]}
            destaqueEm={0.2}
            aviso
          >
            Pronto: já está no cardápio.
          </Passo>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence name="Fim" durationInFrames={3.5 * fps}>
          <FimTela
            name="Fim"
            frase="Logo, WhatsApp, entrega e pagamento."
            proximo="Aparência"
            style={{ backgroundColor: "#1A1410", justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Os dados da sua loja, sempre certos.
          </FimTela>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
