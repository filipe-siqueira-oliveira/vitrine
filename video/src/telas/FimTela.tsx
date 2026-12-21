/** Fim de cada vídeo das telas: a frase da aba, a marca e o próximo vídeo. */
import type { ReactNode } from "react";
import { Easing, Interactive, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const FimTelaInner = ({
  children,
  frase = "",
  proximo = "",
}: {
  readonly children?: ReactNode;
  readonly frase?: string;
  readonly proximo?: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Interactive.Div
        name="Frase da aba"
        style={{
          maxWidth: 920,
          textAlign: "center",
          fontFamily: "Archivo Condensada",
          fontWeight: 800,
          fontSize: 116,
          lineHeight: 1,
          color: "#F4B41A",
          opacity: interpolate(frame, [0.25 * fps, 0.55 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.25 * fps, 0.85 * fps], ["0px 50px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {children}
      </Interactive.Div>
      <Interactive.Div
        name="Frase de apoio"
        style={{
          marginTop: 32,
          maxWidth: 900,
          textAlign: "center",
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.25,
          color: "#FFFFFF",
          opacity: interpolate(frame, [0.5 * fps, 0.8 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.5 * fps, 1 * fps], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {frase}
      </Interactive.Div>
      <Interactive.Div
        name="Traço vermelho"
        style={{
          marginTop: 76,
          width: 140,
          height: 8,
          borderRadius: 4,
          backgroundColor: "#D3172E",
          scale: interpolate(frame, [0.9 * fps, 1.3 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      />
      <Interactive.Div
        name="Marca"
        style={{
          marginTop: 76,
          fontFamily: "Archivo",
          fontWeight: 800,
          fontSize: 84,
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
          opacity: interpolate(frame, [1.1 * fps, 1.4 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [1.1 * fps, 1.6 * fps], ["0px 30px", "0px 0px"], {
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
          opacity: interpolate(frame, [1.3 * fps, 1.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        by Filipe
      </Interactive.Div>
      {proximo === "" ? null : (
        <Interactive.Div
          name="Próximo vídeo"
          style={{
            position: "absolute",
            bottom: 150,
            padding: "20px 44px",
            borderRadius: 999,
            border: "3px solid rgba(244, 180, 26, 0.7)",
            fontFamily: "Archivo",
            fontWeight: 700,
            fontSize: 44,
            color: "#F4B41A",
            opacity: interpolate(frame, [1.7 * fps, 2 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(frame, [1.7 * fps, 2.2 * fps], ["0px 30px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Próximo: {proximo}
        </Interactive.Div>
      )}
    </>
  );
};

export const FimTela = Interactive.create({
  Component: FimTelaInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    ...Interactive.childrenSchema,
    frase: { type: "string", default: "", description: "Frase de apoio" },
    proximo: { type: "string", default: "", description: "Próximo vídeo (vazio = nenhum)" },
  },
});
