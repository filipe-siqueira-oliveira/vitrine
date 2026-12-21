/**
 * Um passo dos vídeos das telas: a legenda no alto e um print do painel dentro
 * do celular, com o toque do dedo e o destaque do que importa.
 *
 * As posições (toque, destaque) são em pixels do print (tela de 375 × 768).
 * Os tempos (destaqueEm, toqueEm) são em segundos, contados do início do passo.
 */
import { Audio } from "@remotion/media";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import type { ReactNode } from "react";
import { Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Celular } from "../Celular";
import { fonteBase } from "../fontes";
import { Legenda } from "../Legenda";
import { corDoTopo } from "./cores";

const BARRA = 44;
const LARGURA = 375;
const ALTURA = 768;
const DEDO = 44;
const FOLGA = 5;

type Entrada = "corte" | "esmaecer" | "rolar" | "celular";
type Gesto = "toque" | "segurar" | "arrastar";
type Som = "clique" | "chave" | "nenhum";
type Ponto = readonly number[];

const cor = (tela: string) => corDoTopo[tela] ?? "#F8F9FD";
const suave = Easing.bezier(0.16, 1, 0.3, 1);
const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function BarraDeStatus() {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: BARRA,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 24px 0 36px",
        fontFamily: fonteBase,
        fontSize: 15,
        fontWeight: 650,
        color: "#111318",
        zIndex: 50,
      }}
    >
      <span>9:41</span>
      <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <Signal size={16} strokeWidth={2.8} />
        <Wifi size={16} strokeWidth={2.8} />
        <BatteryFull size={24} strokeWidth={1.8} />
      </span>
    </div>
  );
}

/** O print que sai (anterior) e o que entra, do jeito escolhido em `entrada`. */
function Prints({ tela, anterior, entrada }: { readonly tela: string; readonly anterior: string; readonly entrada: Entrada }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fim = entrada === "rolar" ? 0.5 * fps : 0.27 * fps;
  const temAnterior = anterior !== "" && (entrada === "esmaecer" || entrada === "rolar") && frame < fim;
  const opacidade = entrada === "esmaecer" || (entrada === "rolar" && anterior !== "") ? interpolate(frame, [0, fim], [0, 1], preso) : 1;
  const desloca = entrada === "rolar" ? interpolate(frame, [0, fim], [320, 0], { ...preso, easing: suave }) : 0;

  return (
    <>
      {temAnterior ? (
        <div style={{ position: "absolute", inset: 0, background: cor(anterior) }}>
          <Img
            src={staticFile(anterior)}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: LARGURA,
              height: ALTURA,
              translate: `0px ${desloca - (entrada === "rolar" ? 320 : 0)}px`,
              opacity: entrada === "rolar" ? 1 - opacidade : 1,
            }}
          />
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, background: cor(tela), opacity: opacidade }}>
        <Img
          src={staticFile(tela)}
          style={{ position: "absolute", top: 0, left: 0, width: LARGURA, height: ALTURA, translate: `0px ${desloca}px` }}
        />
      </div>
    </>
  );
}

/** Fundo da barra de status: a cor do alto do print (troca junto com ele). */
function FundoDaBarra({ tela, anterior, entrada }: { readonly tela: string; readonly anterior: string; readonly entrada: Entrada }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fim = entrada === "rolar" ? 0.5 * fps : 0.27 * fps;
  const troca = anterior !== "" && (entrada === "esmaecer" || entrada === "rolar");
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: LARGURA, height: BARRA, background: troca ? cor(anterior) : cor(tela) }}>
      {troca ? (
        <div style={{ position: "absolute", inset: 0, background: cor(tela), opacity: interpolate(frame, [0, fim], [0, 1], preso) }} />
      ) : null}
    </div>
  );
}

/** Escurece a tela em volta e contorna a parte que importa. */
function Destaque({ caixa, em, saiEm }: { readonly caixa: Ponto; readonly em: number; readonly saiEm: number | null }) {
  const frame = useCurrentFrame();
  const [x, y, w, h] = caixa;
  const entra = [em, em + 8];
  const opacidade =
    saiEm === null
      ? interpolate(frame, entra, [0, 1], preso)
      : interpolate(frame, [entra[0], entra[1], saiEm - 8, saiEm], [0, 1, 1, 0], preso);
  return (
    <div
      style={{
        position: "absolute",
        left: x - FOLGA,
        top: y - FOLGA,
        width: w + FOLGA * 2,
        height: h + FOLGA * 2,
        borderRadius: 14,
        border: "3px solid #F4B41A",
        boxShadow: "0 0 0 9999px rgba(20, 14, 8, 0.46), 0 0 0 6px rgba(244, 180, 26, 0.35)",
        opacity: opacidade,
        scale: interpolate(frame, [em, em + 14], [1.08, 1], { ...preso, easing: suave }),
        zIndex: 20,
      }}
    />
  );
}

/** O dedo: aparece, aperta (com uma onda) e some; ou segura; ou arrasta. */
function Dedo({ ponto, em, gesto, de }: { readonly ponto: Ponto; readonly em: number; readonly gesto: Gesto; readonly de: Ponto }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [x, y] = ponto;
  const arrasta = gesto === "arrastar" && de.length === 2;

  const opacidade = arrasta
    ? interpolate(frame, [em + 4, em + 12], [1, 0], preso)
    : gesto === "segurar"
      ? interpolate(frame, [em - 10, em - 4], [0, 1], preso)
      : interpolate(frame, [em - 10, em - 4, em + 8, em + 16], [0, 1, 1, 0], preso);
  const escala = arrasta
    ? interpolate(frame, [em, em + 5], [0.82, 1], preso)
    : gesto === "segurar"
      ? interpolate(frame, [em - 10, em - 2, em + 1], [1.3, 1, 0.82], preso)
      : interpolate(frame, [em - 10, em - 2, em + 1, em + 6], [1.3, 1, 0.82, 1], preso);
  const desvio = arrasta
    ? interpolate(frame, [0, 0.6 * fps], [1, 0], { ...preso, easing: Easing.bezier(0.45, 0, 0.2, 1) })
    : 0;
  const dx = arrasta ? (de[0] - x) * desvio : 0;
  const dy = arrasta ? (de[1] - y) * desvio : 0;

  return (
    <>
      {arrasta ? null : (
        <span
          style={{
            position: "absolute",
            left: x - DEDO / 2,
            top: y - DEDO / 2,
            width: DEDO,
            height: DEDO,
            borderRadius: "50%",
            border: "3px solid rgba(255, 255, 255, 0.95)",
            opacity: interpolate(frame, [em - 1, em, em + 14], [0, 0.8, 0], preso),
            scale: interpolate(frame, [em, em + 14], [0.6, 2.3], { ...preso, easing: Easing.out(Easing.quad) }),
            zIndex: 30,
          }}
        />
      )}
      <span
        style={{
          position: "absolute",
          left: x - DEDO / 2,
          top: y - DEDO / 2,
          width: DEDO,
          height: DEDO,
          borderRadius: "50%",
          background: "rgba(26, 20, 16, 0.32)",
          border: "3px solid rgba(255, 255, 255, 0.95)",
          boxShadow: "0 6px 16px rgba(0, 0, 0, 0.35)",
          translate: `${dx}px ${dy}px`,
          opacity: opacidade,
          scale: escala,
          zIndex: 31,
        }}
      />
    </>
  );
}

/** Aproxima a tela no destaque, para ler melhor. */
function Aproximar({
  zoom,
  caixa,
  em,
  children,
}: {
  readonly zoom: number;
  readonly caixa: Ponto;
  readonly em: number;
  readonly children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [x, y, w, h] = caixa.length === 4 ? caixa : [0, 0, LARGURA, ALTURA];
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${x + w / 2}px ${y + h / 2}px`,
        scale: zoom === 1 ? 1 : interpolate(frame, [em, em + 0.6 * fps], [1, zoom], { ...preso, easing: suave }),
      }}
    >
      {children}
    </div>
  );
}

function CelularEntrando({ entrada, children }: { readonly entrada: Entrada; readonly children: ReactNode }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 198,
        top: 400,
        translate:
          entrada === "celular"
            ? interpolate(frame, [0, 0.8 * fps], ["0px 1500px", "0px 0px"], { ...preso, easing: Easing.spring({ damping: 200 }) })
            : "0px 0px",
      }}
    >
      {children}
    </div>
  );
}

const dentro = (p: Ponto, c: Ponto) => p[0] >= c[0] && p[0] <= c[0] + c[2] && p[1] >= c[1] && p[1] <= c[1] + c[3];

const PassoInner = ({
  etapa = "",
  children,
  tela = "",
  anterior = "",
  entrada = "esmaecer",
  destaque = [],
  destaqueEm = 0.4,
  zoom = 1,
  toque = [],
  toqueEm = 2,
  gesto = "toque",
  arrastarDe = [],
  som = "clique",
  aviso = false,
}: {
  readonly etapa?: string;
  readonly children?: ReactNode;
  readonly tela?: string;
  readonly anterior?: string;
  readonly entrada?: Entrada;
  readonly destaque?: Ponto;
  readonly destaqueEm?: number;
  readonly zoom?: number;
  readonly toque?: Ponto;
  readonly toqueEm?: number;
  readonly gesto?: Gesto;
  readonly arrastarDe?: Ponto;
  readonly som?: Som;
  readonly aviso?: boolean;
}) => {
  const { fps } = useVideoConfig();
  const q = (s: number) => Math.round(s * fps);
  const temToque = toque.length === 2;
  const temDestaque = destaque.length === 4;
  // O destaque some antes de um toque fora dele, para o dedo não cair no escuro.
  const saiEm = temDestaque && temToque && !dentro(toque, destaque) && q(toqueEm) - 6 > q(destaqueEm) + 16 ? q(toqueEm) - 6 : null;
  const tocaSom = temToque && som !== "nenhum" && gesto !== "arrastar";

  return (
    <>
      <Legenda name="Legenda" etapa={etapa}>
        {children}
      </Legenda>

      <CelularEntrando entrada={entrada}>
        <Celular>
          <FundoDaBarra tela={tela} anterior={anterior} entrada={entrada} />
          <div style={{ position: "absolute", top: BARRA, left: 0, width: LARGURA, height: ALTURA, overflow: "hidden" }}>
            <Aproximar zoom={zoom} caixa={destaque} em={q(destaqueEm)}>
              <Prints tela={tela} anterior={anterior} entrada={entrada} />
              {temDestaque ? <Destaque caixa={destaque} em={q(destaqueEm)} saiEm={saiEm} /> : null}
              {temToque ? <Dedo ponto={toque} em={q(toqueEm)} gesto={gesto} de={arrastarDe} /> : null}
            </Aproximar>
          </div>
          <BarraDeStatus />
        </Celular>
      </CelularEntrando>

      {tocaSom ? (
        <Audio
          name={som === "chave" ? "Som da chave" : "Som do toque"}
          src={staticFile(som === "chave" ? "sons/switch.wav" : "sons/mouse-click.wav")}
          from={q(toqueEm) - 1}
          durationInFrames={som === "chave" ? 20 : 12}
          volume={som === "chave" ? 0.5 : 0.3}
        />
      ) : null}
      {entrada === "celular" ? <Audio name="Vush do celular" src={staticFile("sons/whoosh.wav")} volume={0.3} /> : null}
      {aviso ? <Audio name="Aviso de salvo" src={staticFile("sons/ding.wav")} from={4} volume={0.3} /> : null}
    </>
  );
};

const numero = (description: string, padrao: number) =>
  ({ type: "number", default: padrao, description, step: 0.1, hiddenFromList: false }) as const;
const ponto = (description: string) =>
  ({ type: "array", item: { type: "number" }, default: [], newItemDefault: 0, description }) as const;

export const Passo = Interactive.create({
  Component: PassoInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.childrenSchema,
    etapa: { type: "string", default: "", description: "Etiqueta (no alto)" },
    tela: { type: "string", default: "", description: "Print (caminho em public/)" },
    anterior: { type: "string", default: "", description: "Print que sai (para esmaecer ou rolar)" },
    entrada: {
      type: "enum",
      default: "esmaecer",
      description: "Como o print entra",
      variants: { corte: {}, esmaecer: {}, rolar: {}, celular: {} },
    },
    destaque: ponto("Destaque [x, y, largura, altura]"),
    destaqueEm: numero("Destaque aparece em (s)", 0.4),
    zoom: numero("Aproximar no destaque", 1),
    toque: ponto("Toque [x, y]"),
    toqueEm: numero("Toque em (s)", 2),
    gesto: {
      type: "enum",
      default: "toque",
      description: "Gesto do dedo",
      variants: { toque: {}, segurar: {}, arrastar: {} },
    },
    arrastarDe: ponto("Arrastar de [x, y]"),
    som: { type: "enum", default: "clique", description: "Som do toque", variants: { clique: {}, chave: {}, nenhum: {} } },
    aviso: { type: "boolean", default: false, description: "Som de aviso ao entrar" },
  },
});
