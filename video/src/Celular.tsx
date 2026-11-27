/**
 * Moldura de celular. A tela é montada em tamanho real de celular (375 × 812)
 * e ampliada para caber no vídeo vertical.
 */
import type { ReactNode } from "react";

const ESCALA = 1.74;
const BORDA = 16;
const LARGURA_TELA = 375;
const ALTURA_TELA = 812;

export function Celular({ children }: { readonly children: ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        width: LARGURA_TELA * ESCALA + BORDA * 2,
        height: ALTURA_TELA * ESCALA + BORDA * 2,
        padding: BORDA,
        borderRadius: 66,
        background: "#0D0D0F",
        boxShadow:
          "0 0 0 3px #34343A, inset 0 0 0 2px #1E1E22, 0 60px 110px -30px rgba(80, 45, 0, 0.6), 0 24px 44px -18px rgba(80, 45, 0, 0.45)",
      }}
    >
      {/* Botões laterais */}
      <span style={{ position: "absolute", left: -7, top: 250, width: 5, height: 90, borderRadius: 3, background: "#2A2A2F" }} />
      <span style={{ position: "absolute", left: -7, top: 360, width: 5, height: 90, borderRadius: 3, background: "#2A2A2F" }} />
      <span style={{ position: "absolute", right: -7, top: 300, width: 5, height: 140, borderRadius: 3, background: "#2A2A2F" }} />

      <div
        style={{
          position: "relative",
          width: LARGURA_TELA * ESCALA,
          height: ALTURA_TELA * ESCALA,
          borderRadius: 50,
          overflow: "hidden",
          background: "#FFFFFF",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: LARGURA_TELA,
            height: ALTURA_TELA,
            scale: ESCALA,
            transformOrigin: "0 0",
          }}
        >
          {children}
          {/* Ilha da câmera e barrinha de início do celular */}
          <span
            style={{
              position: "absolute",
              top: 9,
              left: (LARGURA_TELA - 108) / 2,
              width: 108,
              height: 31,
              borderRadius: 16,
              background: "#000000",
              zIndex: 100,
            }}
          />
          <span
            style={{
              position: "absolute",
              bottom: 7,
              left: (LARGURA_TELA - 128) / 2,
              width: 128,
              height: 5,
              borderRadius: 3,
              background: "rgba(20, 22, 28, 0.85)",
              zIndex: 100,
            }}
          />
        </div>
      </div>
    </div>
  );
}
