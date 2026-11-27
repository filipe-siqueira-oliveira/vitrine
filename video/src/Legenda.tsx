/** Legenda do passo, no alto do vídeo: etiqueta escura + frase grande. */
import type { CSSProperties, ReactNode } from "react";
import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

const LegendaInner = ({
  etapa,
  children,
  style,
}: {
  readonly etapa: string;
  readonly children: ReactNode;
  readonly style?: CSSProperties;
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 104, ...style }}>
      <div
        style={{
          display: "inline-flex",
          padding: "10px 24px",
          borderRadius: 999,
          background: "#1A1410",
          color: "#F4B41A",
          fontFamily: "Archivo",
          fontWeight: 700,
          fontSize: 34,
          lineHeight: 1.2,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          opacity: interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0, 14], ["-40px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {etapa}
      </div>
      <div
        style={{
          marginTop: 20,
          fontFamily: "Archivo Condensada",
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1,
          letterSpacing: "-0.01em",
          color: "#1A1410",
          opacity: interpolate(frame, [3, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [3, 18], ["0px 36px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Legenda = Interactive.create({
  Component: LegendaInner,
  layout: "none",
  schema: {
    ...Interactive.childrenSchema,
    etapa: { type: "string", default: "", description: "Etiqueta do passo" },
  },
});
