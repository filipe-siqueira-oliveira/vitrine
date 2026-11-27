/** Vídeo completo: abertura → demonstração no celular → fechamento. */
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { useVideoConfig } from "remotion";
import { Abertura } from "./cenas/Abertura";
import { Demonstracao } from "./cenas/Demonstracao";
import { Fechamento } from "./cenas/Fechamento";

export const VideoPainel = () => {
  const { fps } = useVideoConfig();
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Abertura" durationInFrames={3 * fps}>
        <Abertura
          name="Abertura"
          style={{
            backgroundColor: "#F4B41A",
            backgroundImage: "radial-gradient(circle at 50% 38%, #FFCB45 0%, #F4B41A 55%, #E9A70E 100%)",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />
      <TransitionSeries.Sequence name="Demonstração" durationInFrames={28.5 * fps}>
        <Demonstracao
          name="Demonstração"
          style={{
            backgroundColor: "#F4B41A",
            backgroundImage: "radial-gradient(circle at 50% 38%, #FFCB45 0%, #F4B41A 55%, #E9A70E 100%)",
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={springTiming({ config: { damping: 200 }, durationInFrames: 18 })}
      />
      <TransitionSeries.Sequence name="Fechamento" durationInFrames={4.5 * fps}>
        <Fechamento
          name="Fechamento"
          style={{
            backgroundColor: "#1A1410",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
          }}
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
