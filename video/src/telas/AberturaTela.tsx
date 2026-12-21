/** Abertura de cada vídeo das telas: o ícone da aba, o nome e para que ela serve. */
import { Audio } from "@remotion/media";
import { House, LayoutList, MessageCircle, Palette, ShoppingBag, Store } from "lucide-react";
import type { ReactNode } from "react";
import { Easing, Interactive, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const icones = {
  inicio: House,
  itens: ShoppingBag,
  categorias: LayoutList,
  dados: Store,
  aparencia: Palette,
  mensagens: MessageCircle,
} as const;

type Icone = keyof typeof icones;

const AberturaTelaInner = ({
  icone = "inicio",
  numero = "",
  serve = "",
  children,
}: {
  readonly icone?: Icone;
  readonly numero?: string;
  readonly serve?: string;
  readonly children?: ReactNode;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const Desenho = icones[icone];
  return (
    <>
      <Interactive.Div
        name="Selo da série"
        style={{
          padding: "12px 28px",
          borderRadius: 999,
          backgroundColor: "#1A1410",
          color: "#F4B41A",
          fontFamily: "Archivo",
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          opacity: interpolate(frame, [0, 0.25 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0, 0.5 * fps], ["0px -30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Painel do lojista · {numero}
      </Interactive.Div>
      <Interactive.Div
        name="Ícone da aba"
        style={{
          marginTop: 70,
          width: 260,
          height: 260,
          borderRadius: "50%",
          backgroundColor: "#1A1410",
          color: "#F4B41A",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 40px 80px -30px rgba(80, 45, 0, 0.6)",
          scale: interpolate(frame, [0.1 * fps, 0.75 * fps], [0.4, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 11 }),
            output: "perceptual-scale",
          }),
          rotate: interpolate(frame, [0.1 * fps, 0.75 * fps], ["-14deg", "0deg"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 14 }),
          }),
        }}
      >
        <Desenho size={130} strokeWidth={1.8} />
      </Interactive.Div>
      <Interactive.Div
        name="Nome da aba"
        style={{
          marginTop: 64,
          maxWidth: 920,
          textAlign: "center",
          fontFamily: "Archivo Condensada",
          fontWeight: 800,
          fontSize: 150,
          lineHeight: 0.95,
          letterSpacing: "-0.01em",
          color: "#1A1410",
          opacity: interpolate(frame, [0.3 * fps, 0.55 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.3 * fps, 0.85 * fps], ["0px 60px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {children}
      </Interactive.Div>
      <Interactive.Div
        name="Para que serve"
        style={{
          marginTop: 36,
          maxWidth: 880,
          textAlign: "center",
          fontFamily: "Archivo",
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.25,
          color: "rgba(26, 20, 16, 0.78)",
          opacity: interpolate(frame, [0.55 * fps, 0.85 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0.55 * fps, 1.05 * fps], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {serve}
      </Interactive.Div>
      <Audio name="Vush da abertura" src={staticFile("sons/whoosh.wav")} volume={0.35} />
    </>
  );
};

export const AberturaTela = Interactive.create({
  Component: AberturaTelaInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    ...Interactive.childrenSchema,
    icone: {
      type: "enum",
      default: "inicio",
      description: "Ícone da aba",
      variants: { inicio: {}, itens: {}, categorias: {}, dados: {}, aparencia: {}, mensagens: {} },
    },
    numero: { type: "string", default: "", description: "Número na série (ex.: 1 de 6)" },
    serve: { type: "string", default: "", description: "Para que serve" },
  },
});
