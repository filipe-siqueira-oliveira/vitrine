/** Cena 3: a mensagem final e a marca do Meu Cardápio Fácil. */
import { Easing, Interactive, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const FechamentoInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Interactive.Div
        name="Pergunta"
        style={{
          maxWidth: 920,
          textAlign: "center",
          fontFamily: "Archivo Condensada",
          fontWeight: 800,
          fontSize: 120,
          lineHeight: 1,
          color: "#F4B41A",
          opacity: interpolate(frame, [0.3 * fps, 0.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.3 * fps, 0.9 * fps], ["0px 50px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Mudou o cardápio?
      </Interactive.Div>
      <Interactive.Div
        name="Resposta"
        style={{
          marginTop: 28,
          maxWidth: 920,
          textAlign: "center",
          fontFamily: "Archivo Condensada",
          fontWeight: 800,
          fontSize: 88,
          lineHeight: 1.02,
          color: "#FFFFFF",
          opacity: interpolate(frame, [0.6 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.6 * fps, 1.2 * fps], ["0px 50px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Atualiza em segundos, pelo celular.
      </Interactive.Div>
      <Interactive.Div
        name="Traço vermelho"
        style={{
          marginTop: 80,
          width: 140,
          height: 8,
          borderRadius: 4,
          backgroundColor: "#D3172E",
          scale: interpolate(frame, [1.1 * fps, 1.5 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      />
      <Interactive.Div
        name="Marca"
        style={{
          marginTop: 80,
          fontFamily: "Archivo",
          fontWeight: 800,
          fontSize: 84,
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
          opacity: interpolate(frame, [1.3 * fps, 1.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [1.3 * fps, 1.8 * fps], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Meu Cardápio Fácil
      </Interactive.Div>
      <Interactive.Div
        name="Assinatura"
        style={{
          marginTop: 8,
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 44,
          color: "#F4B41A",
          opacity: interpolate(frame, [1.5 * fps, 1.8 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        by Filipe
      </Interactive.Div>
      <Interactive.Div
        name="Chamada"
        style={{
          marginTop: 90,
          padding: "22px 48px",
          borderRadius: 999,
          backgroundColor: "#F4B41A",
          fontFamily: "Archivo",
          fontWeight: 700,
          fontSize: 48,
          color: "#1A1410",
          scale: interpolate(frame, [1.9 * fps, 2.4 * fps], [0.6, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
          opacity: interpolate(frame, [1.9 * fps, 2.1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Chame no direct
      </Interactive.Div>
    </>
  );
};

export const Fechamento = Interactive.create({
  Component: FechamentoInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
  },
});
