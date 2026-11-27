/**
 * Peças do painel do lojista redesenhadas para o vídeo (mesmas medidas do site:
 * `src/components/ui` e `src/components/lojista/comum.tsx`).
 * Tudo em pixels de celular (tela de 375 px de largura); o <Celular> amplia depois.
 */
import { ChevronDown } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonteBase, fonteLetreiro } from "../fontes";
import { iniciais } from "./dados";
import { cor } from "./tema";

export const limitar = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Quadro atual e um conversor de segundos do roteiro para quadros. */
export function useTempo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = (segundos: number) => Math.round(segundos * fps);
  return { frame, fps, q };
}

/** Texto que vai sendo digitado entre dois quadros. */
export function digitado(texto: string, frame: number, de: number, ate: number) {
  const n = Math.round(interpolate(frame, [de, ate], [0, texto.length], limitar));
  return texto.slice(0, n);
}

export const fotoDoCardapio = (arquivo: string) => staticFile(`chapa-do-tonho/${arquivo}`);

/* ---------- Dedo na tela ---------- */

/** Bolinha que mostra onde o dedo tocou (como o "mostrar toques" do celular). */
export function Toque({ em, x = "50%", y = "50%" }: { readonly em: number; readonly x?: string; readonly y?: string }) {
  const frame = useCurrentFrame();
  const d = frame - em;
  if (d < -8 || d > 14) return null;
  return (
    <span style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: 50, pointerEvents: "none" }}>
      <span
        style={{
          position: "absolute",
          left: -22,
          top: -22,
          width: 44,
          height: 44,
          borderRadius: "50%",
          border: "2.5px solid rgba(20, 22, 28, 0.55)",
          scale: interpolate(d, [0, 14], [1, 2.3], { ...limitar, easing: Easing.out(Easing.cubic) }),
          opacity: interpolate(d, [0, 2, 14], [0, 0.6, 0], limitar),
        }}
      />
      <span
        style={{
          position: "absolute",
          left: -20,
          top: -20,
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: "rgba(30, 33, 42, 0.32)",
          border: "3px solid rgba(255, 255, 255, 0.95)",
          boxShadow: "0 0 0 1.5px rgba(30, 33, 42, 0.4), 0 6px 16px rgba(0, 0, 0, 0.3)",
          opacity: interpolate(d, [-8, -4, 6, 14], [0, 1, 1, 0], limitar),
          scale: interpolate(d, [-8, -1, 1, 5], [1.45, 1, 0.8, 1], limitar),
        }}
      />
    </span>
  );
}

/** Dedo arrastando a tela (rolagem): a bolinha desliza de um ponto a outro. */
export function Arrasto({
  de,
  ate,
  x,
  deY,
  ateY,
}: {
  readonly de: number;
  readonly ate: number;
  readonly x: number;
  readonly deY: number;
  readonly ateY: number;
}) {
  const frame = useCurrentFrame();
  if (frame < de - 6 || frame > ate + 4) return null;
  const y = interpolate(frame, [de, ate], [deY, ateY], { ...limitar, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  return (
    <span
      style={{
        position: "absolute",
        left: x - 20,
        top: y - 20,
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: "rgba(30, 33, 42, 0.32)",
        border: "3px solid rgba(255, 255, 255, 0.95)",
        boxShadow: "0 0 0 1.5px rgba(30, 33, 42, 0.4), 0 6px 16px rgba(0, 0, 0, 0.3)",
        opacity: interpolate(frame, [de - 6, de, ate - 2, ate + 4], [0, 1, 1, 0], limitar),
        zIndex: 60,
        pointerEvents: "none",
      }}
    />
  );
}

/** Leve "afundada" do botão no instante do toque. */
function useAfundar(toque?: number) {
  const frame = useCurrentFrame();
  if (toque === undefined) return 1;
  return interpolate(frame - toque, [-2, 1, 6], [1, 0.96, 1], limitar);
}

/* ---------- Botões ---------- */

type Variante = "primario" | "secundario" | "fantasma" | "perigo";
type Tamanho = "sm" | "md" | "lg";

const estiloVariante: Record<Variante, CSSProperties> = {
  primario: {
    background: cor.destaque,
    color: cor.sobreDestaque,
    boxShadow: `0 1px 0 rgba(255, 255, 255, 0.18) inset, 0 6px 18px -8px ${cor.sombra}`,
  },
  secundario: { background: cor.superficie, color: cor.texto, boxShadow: `inset 0 0 0 1.5px ${cor.bordaForte}` },
  fantasma: { background: "transparent", color: cor.texto },
  perigo: { background: "transparent", color: cor.perigo, boxShadow: "inset 0 0 0 1.5px currentColor" },
};

const estiloTamanho: Record<Tamanho, CSSProperties> = {
  sm: { minHeight: 40, padding: "0 14px", fontSize: 14, gap: 6 },
  md: { minHeight: 48, padding: "0 20px", fontSize: 16, gap: 8 },
  lg: { minHeight: 56, padding: "0 22px", fontSize: 18, gap: 10 },
};

function Giro() {
  const frame = useCurrentFrame();
  return (
    <span
      style={{
        position: "absolute",
        width: "1.1em",
        height: "1.1em",
        borderRadius: "50%",
        border: "2px solid currentColor",
        borderRightColor: "transparent",
        rotate: `${frame * 14}deg`,
      }}
    />
  );
}

export function Botao({
  variante = "primario",
  tamanho = "md",
  icone,
  children,
  toque,
  carregando,
  bloco,
}: {
  readonly variante?: Variante;
  readonly tamanho?: Tamanho;
  readonly icone?: ReactNode;
  readonly children?: ReactNode;
  readonly toque?: number;
  readonly carregando?: boolean;
  readonly bloco?: boolean;
}) {
  const escala = useAfundar(toque);
  return (
    <span
      style={{
        position: "relative",
        display: bloco ? "flex" : "inline-flex",
        width: bloco ? "100%" : "auto",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 14,
        fontWeight: 650,
        lineHeight: 1.15,
        whiteSpace: "nowrap",
        scale: escala,
        ...estiloVariante[variante],
        ...estiloTamanho[tamanho],
      }}
    >
      {carregando && <Giro />}
      <span style={{ display: "contents", visibility: carregando ? "hidden" : "visible" }}>
        {icone && <span style={{ display: "flex", visibility: carregando ? "hidden" : "visible" }}>{icone}</span>}
        {children && <span style={{ visibility: carregando ? "hidden" : "visible" }}>{children}</span>}
      </span>
      {toque !== undefined && <Toque em={toque} />}
    </span>
  );
}

/** Botão redondo só com ícone (variante "fantasma" do site). */
export function BotaoIcone({ children }: { readonly children: ReactNode }) {
  return (
    <span style={{ display: "inline-grid", placeItems: "center", width: 44, height: 44, borderRadius: "50%", color: cor.texto, flexShrink: 0 }}>
      {children}
    </span>
  );
}

/* ---------- Liga/desliga (Switch do antd) ---------- */

/** `ligado` vai de 0 (desligado) a 1 (ligado), para poder animar. */
export function Interruptor({ ligado }: { readonly ligado: number }) {
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        width: 44,
        height: 22,
        borderRadius: 11,
        background: interpolateColors(ligado, [0, 1], ["rgba(0, 0, 0, 0.25)", cor.sucesso]),
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: 2 + ligado * 22,
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#FFFFFF",
          boxShadow: "0 2px 4px 0 rgba(0, 35, 11, 0.2)",
        }}
      />
    </span>
  );
}

/* ---------- Etiquetas e miniaturas ---------- */

export function Etiqueta({ tom = "neutro", children }: { readonly tom?: "perigo" | "destaque" | "neutro"; readonly children: ReactNode }) {
  const cores =
    tom === "perigo"
      ? { background: cor.perigoSuave, color: cor.perigo }
      : tom === "destaque"
        ? { background: cor.destaqueSuave, color: cor.destaque }
        : { background: cor.superficieAfundada, color: cor.textoSuave };
  return (
    <span style={{ display: "inline-block", padding: "1px 8px", borderRadius: 999, fontSize: 12, fontWeight: 700, lineHeight: "18px", ...cores }}>
      {children}
    </span>
  );
}

export function Miniatura({ nome, foto }: { readonly nome: string; readonly foto?: string }) {
  return (
    <span
      style={{
        position: "relative",
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        width: 52,
        height: 52,
        borderRadius: 14,
        overflow: "hidden",
        background: cor.superficieAfundada,
        color: cor.textoFraco,
        fontWeight: 800,
        fontSize: 14,
      }}
    >
      {foto ? <Img src={fotoDoCardapio(foto)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : iniciais(nome)}
    </span>
  );
}

/* ---------- Formulário ---------- */

export function Campo({
  rotulo,
  opcional,
  dica,
  children,
}: {
  readonly rotulo: string;
  readonly opcional?: boolean;
  readonly dica?: string;
  readonly children: ReactNode;
}) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ fontSize: 14, fontWeight: 650, lineHeight: "20px" }}>
        {rotulo} {opcional && <span style={{ fontWeight: 450, color: cor.textoFraco }}>(opcional)</span>}
      </div>
      {children}
      {dica && <div style={{ fontSize: 14, lineHeight: "20px", color: cor.textoSuave }}>{dica}</div>}
    </div>
  );
}

/** Caixa de texto. `digitando` deixa o cursor fixo (sem piscar). */
export function Entrada({
  valor,
  placeholder,
  focado,
  digitando,
  prefixo,
  multilinha,
  toque,
}: {
  readonly valor: string;
  readonly placeholder: string;
  readonly focado: boolean;
  readonly digitando?: boolean;
  readonly prefixo?: string;
  readonly multilinha?: boolean;
  readonly toque?: number;
}) {
  const frame = useCurrentFrame();
  const cursorVisivel = focado && (digitando || Math.floor(frame / 16) % 2 === 0);
  const cursor = (
    <span
      style={{
        display: "inline-block",
        width: 1.5,
        height: 20,
        marginLeft: 1,
        marginRight: valor ? 0 : -2.5,
        verticalAlign: -4,
        background: cursorVisivel ? cor.texto : "transparent",
      }}
    />
  );
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: multilinha ? "flex-start" : "center",
        minHeight: multilinha ? 72 : 48,
        padding: multilinha ? "11px 11px" : "0 11px",
        borderRadius: 12,
        background: cor.superficie,
        border: `1px solid ${focado ? cor.destaque : cor.bordaForte}`,
        boxShadow: focado ? `0 0 0 3px ${cor.destaqueSuave}` : "none",
        fontSize: 16,
        lineHeight: "24px",
      }}
    >
      {prefixo && <span style={{ marginRight: 4 }}>{prefixo}</span>}
      <span style={{ flex: 1, minWidth: 0, whiteSpace: multilinha ? "normal" : "nowrap", overflow: "hidden" }}>
        {valor}
        {focado && cursor}
        {!valor && <span style={{ color: cor.textoFraco }}>{placeholder}</span>}
      </span>
      {toque !== undefined && <Toque em={toque} x="40%" />}
    </div>
  );
}

/** Lista de opções fechada (Select do antd). */
export function Selecao({ valor }: { readonly valor: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 48,
        padding: "0 11px",
        borderRadius: 12,
        background: cor.superficie,
        border: `1px solid ${cor.bordaForte}`,
        fontSize: 16,
      }}
    >
      <span>{valor}</span>
      <ChevronDown size={16} color={cor.textoFraco} />
    </div>
  );
}

/** Liga/desliga com título e explicação (LinhaSwitch do site). */
export function LinhaSwitch({ rotulo, dica, ligado }: { readonly rotulo: string; readonly dica: string; readonly ligado: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
      <div>
        <div style={{ fontWeight: 650, fontSize: 14, lineHeight: "20px" }}>{rotulo}</div>
        <div style={{ marginTop: 2, fontSize: 14, lineHeight: "20px", color: cor.textoSuave }}>{dica}</div>
      </div>
      <Interruptor ligado={ligado ? 1 : 0} />
    </div>
  );
}

/** Título com a letra de letreiro (nome da loja, títulos de janela e de grupo). */
export const estiloLetreiro: CSSProperties = { fontFamily: fonteLetreiro, fontWeight: 800 };
export const estiloTextoBase: CSSProperties = { fontFamily: fonteBase };
