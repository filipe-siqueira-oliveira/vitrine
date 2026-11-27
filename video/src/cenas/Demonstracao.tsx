/**
 * Cena 2: o celular com o painel e as legendas de cada passo.
 * Os sons dos toques seguem o `painel/roteiro.ts` (mude lá para mudar o ritmo).
 */
import { Audio } from "@remotion/media";
import { Easing, Interactive, interpolate, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { Celular } from "../Celular";
import { Legenda } from "../Legenda";
import { janelasAbrindo, roteiro, toquesComClique } from "../painel/roteiro";
import { TelaPainel } from "../painel/TelaPainel";

const SonsDosToques = () => {
  const { fps } = useVideoConfig();
  const q = (segundos: number) => Math.round(segundos * fps);
  return (
    <>
      <Audio name="Vush do celular entrando" src={staticFile("sons/whoosh.wav")} volume={0.35} />
      <Audio name="Chave À venda" src={staticFile("sons/switch.wav")} from={q(roteiro.toqueVenda) - 1} volume={0.5} />
      {toquesComClique.map((s) => (
        <Audio key={`clique-${s}`} name="Clique" src={staticFile("sons/mouse-click.wav")} from={q(s) - 1} durationInFrames={12} volume={0.3} />
      ))}
      {janelasAbrindo.map((s) => (
        <Audio key={`vush-${s}`} name="Janela abrindo" src={staticFile("sons/whoosh.wav")} from={q(s) + 3} volume={0.16} />
      ))}
      <Audio name="Item criado" src={staticFile("sons/ding.wav")} from={q(roteiro.avisoItem[0])} volume={0.3} />
    </>
  );
};

const DemonstracaoInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Interactive.Div
        name="Celular"
        style={{
          position: "absolute",
          left: 198,
          top: 400,
          translate: interpolate(frame, [0, 0.8 * fps], ["0px 1500px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <Celular>
          <TelaPainel />
        </Celular>
      </Interactive.Div>

      <Track name="Legendas">
        <Legenda name="Legenda: Itens" from={0.5 * fps} durationInFrames={4.5 * fps} etapa="Passo 1 · Itens">
          Voltou ao estoque? Um toque e já está à venda.
        </Legenda>
        <Legenda name="Legenda: Categorias" from={5 * fps} durationInFrames={7 * fps} etapa="Passo 2 · Categorias">
          Crie categorias para organizar o cardápio.
        </Legenda>
        <Legenda name="Legenda: Novo item" from={12 * fps} durationInFrames={12.5 * fps} etapa="Passo 3 · Novo item">
          Cadastre o item com foto, preço e descrição.
        </Legenda>
        <Legenda name="Legenda: Pronto" from={24.5 * fps} durationInFrames={4 * fps} etapa="Pronto!">
          Já está no cardápio, na hora.
        </Legenda>
      </Track>

      <SonsDosToques />
    </>
  );
};

export const Demonstracao = Interactive.create({
  Component: DemonstracaoInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
  },
});
