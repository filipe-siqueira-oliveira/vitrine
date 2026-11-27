/** Cena 1: logo da Chapa do Tonho e a chamada do vídeo. */
import { Audio } from "@remotion/media";
import { Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const AberturaInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Img
        name="Logo da Chapa do Tonho"
        src={staticFile("chapa-do-tonho/logo.webp")}
        style={{
          width: 440,
          height: 440,
          borderRadius: "50%",
          boxShadow: "0 40px 80px -30px rgba(80, 45, 0, 0.6)",
          scale: interpolate(frame, [0, 0.7 * fps], [0.4, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 11 }),
            output: "perceptual-scale",
          }),
          rotate: interpolate(frame, [0, 0.7 * fps], ["-16deg", "0deg"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 14 }),
          }),
        }}
      />
      <Interactive.Div
        name="Título da abertura"
        style={{
          marginTop: 70,
          maxWidth: 900,
          textAlign: "center",
          fontFamily: "Archivo Condensada",
          fontWeight: 800,
          fontSize: 112,
          lineHeight: 0.98,
          letterSpacing: "-0.01em",
          color: "#1A1410",
          opacity: interpolate(frame, [0.3 * fps, 0.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.3 * fps, 0.9 * fps], ["0px 60px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Veja como é fácil mexer no seu cardápio
      </Interactive.Div>
      <Interactive.Div
        name="Subtítulo da abertura"
        style={{
          marginTop: 40,
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 44,
          color: "rgba(26, 20, 16, 0.75)",
          opacity: interpolate(frame, [0.6 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.6 * fps, 1.1 * fps], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Painel do lojista · Chapa do Tonho
      </Interactive.Div>
      <Audio name="Vush da abertura" src={staticFile("sons/whoosh.wav")} volume={0.4} />
    </>
  );
};

export const Abertura = Interactive.create({
  Component: AberturaInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
  },
});
