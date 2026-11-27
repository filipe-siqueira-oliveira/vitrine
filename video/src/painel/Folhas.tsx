/**
 * Janelas que sobem de baixo no celular (Sheet do site): Nova categoria e Novo item.
 * E a galeria de fotos do próprio celular, que abre ao tocar em "Escolher foto".
 */
import { Check, ImagePlus, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { Img } from "remotion";
import { galeria, novaCategoria } from "./dados";
import { cor } from "./tema";
import { Botao, BotaoIcone, Campo, Entrada, LinhaSwitch, Selecao, Toque, estiloLetreiro, fotoDoCardapio } from "./ui";

/** Moldura da janela. `progresso` vai de 0 (fechada) a 1 (aberta). */
function Folha({
  progresso,
  titulo,
  rodape,
  rolagem = 0,
  children,
}: {
  readonly progresso: number;
  readonly titulo: string;
  readonly rodape: ReactNode;
  readonly rolagem?: number;
  readonly children: ReactNode;
}) {
  if (progresso <= 0.001) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 20 }}>
      <div style={{ position: "absolute", inset: 0, background: cor.sobreposicao, opacity: progresso }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          maxHeight: "94%",
          display: "flex",
          flexDirection: "column",
          background: cor.superficieElevada,
          borderRadius: "28px 28px 0 0",
          overflow: "hidden",
          translate: `0px ${(1 - progresso) * 104}%`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            minHeight: 52,
            padding: "14px 12px 6px 20px",
            borderBottom: `1px solid ${cor.borda}`,
            flexShrink: 0,
          }}
        >
          <h2 style={{ flex: 1, margin: 0, fontSize: 25, lineHeight: 1.05, letterSpacing: "-0.01em", ...estiloLetreiro }}>{titulo}</h2>
          <BotaoIcone>
            <X size={22} />
          </BotaoIcone>
        </div>
        <div style={{ flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}>
          <div style={{ display: "grid", gap: 18, padding: 20, translate: `0px ${-rolagem}px` }}>{children}</div>
        </div>
        <div style={{ padding: "12px 16px 18px", borderTop: `1px solid ${cor.borda}`, flexShrink: 0 }}>{rodape}</div>
      </div>
    </div>
  );
}

/* ---------- Nova categoria ---------- */

export function FolhaCategoria({
  progresso,
  nome,
  focado,
  digitando,
  carregando,
  toqueNome,
  toqueCriar,
}: {
  readonly progresso: number;
  readonly nome: string;
  readonly focado: boolean;
  readonly digitando: boolean;
  readonly carregando: boolean;
  readonly toqueNome: number;
  readonly toqueCriar: number;
}) {
  return (
    <Folha
      progresso={progresso}
      titulo="Nova categoria"
      rodape={
        <Botao bloco tamanho="lg" carregando={carregando} toque={toqueCriar}>
          Criar categoria
        </Botao>
      }
    >
      <Campo rotulo="Nome">
        <Entrada valor={nome} placeholder="Ex: Lanches" focado={focado} digitando={digitando} toque={toqueNome} />
      </Campo>
      <LinhaSwitch
        rotulo="Mostrar no cardápio"
        dica="Desligada, a categoria e os itens dela somem do cardápio (útil para itens de época)."
        ligado
      />
    </Folha>
  );
}

/* ---------- Novo item ---------- */

export type CampoFocado = "nome" | "preco" | "descricao" | null;

export function FolhaItem({
  progresso,
  rolagem,
  foto,
  entradaFoto,
  nome,
  preco,
  descricao,
  foco,
  digitando,
  carregando,
  toques,
}: {
  readonly progresso: number;
  readonly rolagem: number;
  readonly foto: "vazia" | "preparando" | "pronta";
  /** 0 a 1: a foto escolhida aparecendo */
  readonly entradaFoto: number;
  readonly nome: string;
  readonly preco: string;
  readonly descricao: string;
  readonly foco: CampoFocado;
  readonly digitando: boolean;
  readonly carregando: boolean;
  readonly toques: {
    readonly escolherFoto: number;
    readonly nome: number;
    readonly preco: number;
    readonly descricao: number;
    readonly criar: number;
  };
}) {
  return (
    <Folha
      progresso={progresso}
      titulo="Novo item"
      rolagem={rolagem}
      rodape={
        <Botao bloco tamanho="lg" carregando={carregando} toque={toques.criar}>
          Criar item
        </Botao>
      }
    >
      {/* Foto (CampoFoto do site) */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span
          style={{
            position: "relative",
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            width: 104,
            height: 104,
            borderRadius: 20,
            overflow: "hidden",
            background: cor.superficieAfundada,
            color: cor.textoFraco,
          }}
        >
          <ImagePlus size={30} />
          {foto === "pronta" && (
            <Img
              src={fotoDoCardapio("batata-cheddar-bacon.webp")}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: entradaFoto,
                scale: 1.15 - 0.15 * entradaFoto,
              }}
            />
          )}
        </span>
        <div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
          {foto === "pronta" ? (
            <>
              <Botao variante="secundario" tamanho="sm">
                Trocar foto
              </Botao>
              <Botao variante="perigo" tamanho="sm" icone={<Trash2 size={16} />}>
                Tirar foto
              </Botao>
            </>
          ) : (
            <>
              <Botao variante="secundario" tamanho="sm" carregando={foto === "preparando"} toque={toques.escolherFoto}>
                Escolher foto
              </Botao>
              {foto === "preparando" && <span style={{ fontSize: 14, color: cor.textoSuave }}>Preparando a foto…</span>}
            </>
          )}
        </div>
      </div>

      <Campo rotulo="Nome">
        <Entrada valor={nome} placeholder="Ex: X-Bacon" focado={foco === "nome"} digitando={digitando && foco === "nome"} toque={toques.nome} />
      </Campo>

      <Campo rotulo="Preço" opcional dica="Deixe vazio para mostrar “sob consulta”.">
        <Entrada
          valor={preco}
          placeholder="0,00"
          prefixo="R$"
          focado={foco === "preco"}
          digitando={digitando && foco === "preco"}
          toque={toques.preco}
        />
      </Campo>

      <Campo rotulo="Descrição" opcional>
        <Entrada
          valor={descricao}
          placeholder="Ex: Pão brioche, hambúrguer 150 g, bacon e queijo."
          multilinha
          focado={foco === "descricao"}
          digitando={digitando && foco === "descricao"}
          toque={toques.descricao}
        />
      </Campo>

      <Campo rotulo="Categoria">
        <Selecao valor={novaCategoria} />
      </Campo>

      <LinhaSwitch rotulo="À venda" dica="Desligado, aparece como esgotado e não dá para pedir." ligado />
      <LinhaSwitch rotulo="Em promoção" dica="Aparece em destaque no topo do cardápio." ligado={false} />
      <LinhaSwitch rotulo="Mostrar no cardápio" dica="Desligado, o item fica guardado aqui, mas some do cardápio." ligado />
    </Folha>
  );
}

/* ---------- Galeria de fotos do celular ---------- */

export function Galeria({ progresso, toqueFoto, escolhida }: { readonly progresso: number; readonly toqueFoto: number; readonly escolhida: boolean }) {
  if (progresso <= 0.001) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0, 0, 0, 0.4)", opacity: progresso }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 54,
          bottom: 0,
          background: "#F2F2F7",
          borderRadius: "14px 14px 0 0",
          overflow: "hidden",
          translate: `0px ${(1 - progresso) * 100}%`,
        }}
      >
        <div style={{ width: 36, height: 5, borderRadius: 3, background: "#C7C7CC", margin: "6px auto 0" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", height: 46 }}>
          <span style={{ position: "absolute", left: 16, fontSize: 17, color: "#007AFF" }}>Cancelar</span>
          <span style={{ fontSize: 17, fontWeight: 650 }}>Fotos</span>
        </div>
        <div style={{ padding: "4px 16px 10px", fontSize: 13, fontWeight: 600, color: "#8E8E93", letterSpacing: "0.02em" }}>RECENTES</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
          {galeria.map((arquivo, i) => (
            <span key={i} style={{ position: "relative", aspectRatio: "1", overflow: "hidden", background: "#DDD" }}>
              <Img src={fotoDoCardapio(arquivo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              {i === 1 && escolhida && (
                <>
                  <span style={{ position: "absolute", inset: 0, background: "rgba(255, 255, 255, 0.25)" }} />
                  <span
                    style={{
                      position: "absolute",
                      right: 6,
                      bottom: 6,
                      display: "grid",
                      placeItems: "center",
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      background: "#007AFF",
                      border: "2px solid #FFFFFF",
                      color: "#FFFFFF",
                    }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                </>
              )}
              {i === 1 && <Toque em={toqueFoto} />}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
