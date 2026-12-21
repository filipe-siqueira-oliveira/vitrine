/** Vídeo da aba Itens: esgotado, editar, promoção, prévia, ordem e item novo. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AberturaTela } from "./AberturaTela";
import { FimTela } from "./FimTela";
import { Passo } from "./Passo";

export const VideoItens = () => {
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
            icone="itens"
            numero="2 de 6"
            serve="Preço, foto, promoção, esgotado e a ordem da lista."
            style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Itens
          </AberturaTela>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        <TransitionSeries.Sequence name="Itens" durationInFrames={2.8 * fps}>
          <Passo
            name="Itens"
            etapa="Itens"
            tela="telas/itens/01-topo.jpg"
            entrada="celular"
            destaque={[120, 96, 99, 44]}
            destaqueEm={0.9}
          >
            Tudo o que você vende, num lugar só.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Esgotou" durationInFrames={2.8 * fps}>
          <Passo
            name="Esgotou"
            etapa="Esgotou?"
            tela="telas/itens/02-lista.jpg"
            anterior="telas/itens/01-topo.jpg"
            entrada="rolar"
            destaque={[277, 229, 76, 56]}
            destaqueEm={0.7}
            toque={[315, 247]}
            toqueEm={2.2}
            som="chave"
          >
            Acabou? Desligue a chave do item.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Esgotado" durationInFrames={3 * fps}>
          <Passo
            name="Esgotado"
            etapa="Esgotado"
            tela="telas/itens/07-esgotado.jpg"
            anterior="telas/itens/02-lista.jpg"
            entrada="corte"
            destaque={[16, 218, 343, 77]}
            destaqueEm={0.2}
            toque={[146, 170]}
            toqueEm={2.4}
          >
            O cliente vê “Esgotado” na hora.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Editar" durationInFrames={2.8 * fps}>
          <Passo
            name="Editar"
            etapa="Editar"
            tela="telas/itens/03-editor.jpg"
            anterior="telas/itens/07-esgotado.jpg"
            entrada="esmaecer"
            destaque={[14, 379, 347, 64]}
            destaqueEm={0.6}
          >
            Toque no item para mudar preço, foto e texto.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Promoção" durationInFrames={3.4 * fps}>
          <Passo
            name="Promoção"
            etapa="Promoção"
            tela="telas/itens/04-promocao.jpg"
            anterior="telas/itens/03-editor.jpg"
            entrada="rolar"
            destaque={[14, 371, 141, 64]}
            destaqueEm={0.7}
            toque={[109, 728]}
            toqueEm={2.8}
          >
            Promoção por %: o preço novo sai sozinho.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Ver como fica" durationInFrames={2.8 * fps}>
          <Passo
            name="Ver como fica"
            etapa="Ver como fica"
            tela="telas/itens/05-previa-lista.jpg"
            anterior="telas/itens/04-promocao.jpg"
            entrada="esmaecer"
            toque={[223, 86]}
            toqueEm={2.3}
          >
            Veja como o cliente vê, antes de salvar.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Item aberto" durationInFrames={2.6 * fps}>
          <Passo
            name="Item aberto"
            etapa="Item aberto"
            tela="telas/itens/06-previa-aberto.jpg"
            anterior="telas/itens/05-previa-lista.jpg"
            entrada="esmaecer"
          >
            Até o item aberto, com a foto grande.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Mudar ordem" durationInFrames={2.1 * fps}>
          <Passo
            name="Mudar ordem"
            etapa="Mudar ordem"
            tela="telas/itens/08-antes-ordem.jpg"
            anterior="telas/itens/06-previa-aberto.jpg"
            entrada="esmaecer"
            toque={[167, 44]}
            toqueEm={1.5}
          >
            Quer outra ordem? “Mudar ordem”.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Arrastar" durationInFrames={2.4 * fps}>
          <Passo
            name="Arrastar"
            etapa="Arrastar"
            tela="telas/itens/09-ordem.jpg"
            anterior="telas/itens/08-antes-ordem.jpg"
            entrada="esmaecer"
            destaque={[14, 506, 44, 99]}
            destaqueEm={0.3}
            toque={[36, 555]}
            toqueEm={1.8}
            gesto="segurar"
          >
            Segure nos pontinhos e arraste.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Soltar" durationInFrames={2.8 * fps}>
          <Passo
            name="Soltar"
            etapa="Soltar"
            tela="telas/itens/10-arrastando.jpg"
            anterior="telas/itens/09-ordem.jpg"
            entrada="esmaecer"
            toque={[36, 675]}
            toqueEm={1.6}
            gesto="arrastar"
            arrastarDe={[36, 555]}
          >
            Solte onde quiser. Promoção segue no topo.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Novo item" durationInFrames={2.1 * fps}>
          <Passo
            name="Novo item"
            etapa="Novo item"
            tela="telas/itens/11-antes-novo.jpg"
            anterior="telas/itens/10-arrastando.jpg"
            entrada="esmaecer"
            toque={[301, 160]}
            toqueEm={1.5}
          >
            Vende algo novo? “Novo item”.
          </Passo>
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence name="Cadastrar" durationInFrames={3 * fps}>
          <Passo
            name="Cadastrar"
            etapa="Cadastrar"
            tela="telas/itens/12-novo.jpg"
            anterior="telas/itens/11-antes-novo.jpg"
            entrada="esmaecer"
          >
            Foto, nome, preço e pronto.
          </Passo>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
        />
        <TransitionSeries.Sequence name="Fim" durationInFrames={3.5 * fps}>
          <FimTela
            name="Fim"
            frase="Esgotou, mudou o preço, entrou item novo: na hora."
            proximo="Categorias"
            style={{ backgroundColor: "#1A1410", justifyContent: "center", alignItems: "center", flexDirection: "column" }}
          >
            Seu cardápio sempre em dia.
          </FimTela>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
