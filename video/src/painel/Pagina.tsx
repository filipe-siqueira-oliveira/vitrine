/**
 * A página /minha-loja/chapa-do-tonho: topo, abas e as listas de Itens e Categorias.
 * Medidas copiadas de EstruturaLojista.tsx, ListaItens.tsx, ListaCategorias.tsx e comum.tsx.
 */
import { ArrowUpDown, ChevronRight, ExternalLink, LogOut, Moon, Plus } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { fonteBase } from "../fontes";
import { cardapio, formatarPreco, novaCategoria, novoItem, type Item } from "./dados";
import { cor } from "./tema";
import { Botao, BotaoIcone, Etiqueta, Interruptor, Miniatura, Toque, estiloLetreiro } from "./ui";

export type Aba = "itens" | "categorias";

export type EstadoPagina = {
  readonly aba: Aba;
  /** Posição da pílula branca das abas: 0 = Itens, 1 = Categorias */
  readonly indicadorAba: number;
  readonly conteudoOpacidade: number;
  /** Chave "À venda" do Monstro da chapa, de 0 a 1 */
  readonly vendaMonstro: number;
  readonly categoriaCriada: boolean;
  readonly brilhoCategoria: number;
  readonly itemCriado: boolean;
  readonly brilhoItem: number;
  readonly toques: {
    readonly venda: number;
    readonly abaCategorias: number;
    readonly abaItens: number;
    readonly novaCategoria: number;
    readonly adicionarEm: number;
  };
};

/* ---------- Topo ---------- */

function Topo() {
  return (
    <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: "30px", ...estiloLetreiro }}>Chapa do Tonho</h1>
        <p
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px 14px",
            margin: "8px 0 0",
            fontSize: 14,
            lineHeight: "20px",
            color: cor.textoSuave,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 650, color: cor.texto }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: cor.sucesso }} />
            No ar
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontWeight: 600,
              textDecoration: "underline",
              textUnderlineOffset: 3,
            }}
          >
            Ver meu cardápio <ExternalLink size={14} />
          </span>
        </p>
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0, marginTop: -6 }}>
        <BotaoIcone>
          <Moon size={20} />
        </BotaoIcone>
        <BotaoIcone>
          <LogOut size={20} />
        </BotaoIcone>
      </div>
    </header>
  );
}

/* ---------- Abas ---------- */

const LARGURA_ABA = (343 - 8 - 12) / 3;

function Abas({ estado }: { readonly estado: EstadoPagina }) {
  const abas = [
    { rotulo: "Itens", ativa: estado.aba === "itens", toque: estado.toques.abaItens },
    { rotulo: "Categorias", ativa: estado.aba === "categorias", toque: estado.toques.abaCategorias },
    { rotulo: "Dados da loja", ativa: false, toque: undefined },
  ];
  return (
    <nav
      style={{
        position: "relative",
        display: "flex",
        gap: 6,
        margin: "20px 0 18px",
        padding: 4,
        borderRadius: 999,
        background: cor.superficieAfundada,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 4,
          left: 4 + estado.indicadorAba * (LARGURA_ABA + 6),
          width: LARGURA_ABA,
          height: 40,
          borderRadius: 999,
          background: cor.superficieElevada,
          boxShadow: `0 1px 3px ${cor.sombra}`,
        }}
      />
      {abas.map((a) => (
        <span
          key={a.rotulo}
          style={{
            position: "relative",
            flex: 1,
            display: "grid",
            placeItems: "center",
            minHeight: 40,
            padding: "0 10px",
            fontSize: 14,
            fontWeight: 650,
            whiteSpace: "nowrap",
            color: a.ativa ? cor.texto : cor.textoSuave,
          }}
        >
          {a.rotulo}
          {a.toque !== undefined && <Toque em={a.toque} />}
        </span>
      ))}
    </nav>
  );
}

/* ---------- Peças das listas ---------- */

function BarraLista({ contagem, botao, toque }: { readonly contagem: string; readonly botao: string; readonly toque?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
      <span style={{ color: cor.textoSuave, fontSize: 14 }}>{contagem}</span>
      <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
        <Botao variante="secundario" tamanho="sm" icone={<ArrowUpDown size={16} />}>
          Ordenar
        </Botao>
        <Botao tamanho="sm" icone={<Plus size={16} />} toque={toque}>
          {botao}
        </Botao>
      </div>
    </div>
  );
}

function TituloGrupo({
  titulo,
  n,
  primeiro,
  refTitulo,
}: {
  readonly titulo: string;
  readonly n: number;
  readonly primeiro?: boolean;
  readonly refTitulo?: Ref<HTMLHeadingElement>;
}) {
  return (
    <h2
      ref={refTitulo}
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 8,
        margin: `${primeiro ? 6 : 26}px 0 8px`,
        fontSize: 20,
        lineHeight: "26px",
        ...estiloLetreiro,
      }}
    >
      {titulo}
      <span style={{ fontFamily: fonteBase, fontSize: 14, fontWeight: 500, color: cor.textoFraco }}>{n}</span>
    </h2>
  );
}

function Cartao({ children }: { readonly children: ReactNode }) {
  return (
    <div
      style={{
        borderRadius: 20,
        background: cor.superficie,
        boxShadow: `inset 0 0 0 1px ${cor.borda}`,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
}

/** Uma linha do cartão. `brilho` (0 a 1) pinta de azul clarinho quando acabou de ser criada. */
function Linha({
  primeira,
  brilho = 0,
  children,
  controle,
  refLinha,
}: {
  readonly primeira: boolean;
  readonly brilho?: number;
  readonly children: ReactNode;
  readonly controle: ReactNode;
  readonly refLinha?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={refLinha}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        paddingRight: 12,
        borderTop: primeira ? "none" : `1px solid ${cor.borda}`,
        background: `rgba(48, 70, 197, ${0.14 * brilho})`,
      }}
    >
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12, padding: "12px 4px 12px 14px" }}>
        {children}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>{controle}</div>
    </div>
  );
}

function TextoLinha({ nome, detalhe }: { readonly nome: string; readonly detalhe: ReactNode }) {
  return (
    <span style={{ minWidth: 0, display: "grid", gap: 2 }}>
      <span style={{ fontWeight: 650, lineHeight: "22px" }}>{nome}</span>
      <span
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "4px 8px",
          fontSize: 14,
          lineHeight: "20px",
          color: cor.textoSuave,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {detalhe}
      </span>
    </span>
  );
}

function AdicionarEm({ categoria, toque }: { readonly categoria: string; readonly toque?: number }) {
  return (
    <div style={{ marginTop: 6 }}>
      <Botao variante="fantasma" tamanho="sm" icone={<Plus size={16} />} toque={toque}>
        Adicionar em {categoria}
      </Botao>
    </div>
  );
}

/* ---------- Aba Itens ---------- */

function LinhaItem({
  item,
  primeira,
  aVenda,
  brilho,
  toqueVenda,
  refLinha,
}: {
  readonly item: Item;
  readonly primeira: boolean;
  /** 0 a 1, para animar a chave */
  readonly aVenda: number;
  readonly brilho?: number;
  readonly toqueVenda?: number;
  readonly refLinha?: Ref<HTMLDivElement>;
}) {
  const disponivel = aVenda > 0.5;
  const detalhe = (
    <>
      {item.promocional !== undefined ? (
        <>
          {formatarPreco(item.promocional)}
          <s style={{ color: cor.textoFraco }}>{formatarPreco(item.preco)}</s>
        </>
      ) : (
        formatarPreco(item.preco)
      )}
      {!disponivel && <Etiqueta tom="perigo">Esgotado</Etiqueta>}
      {item.promocional !== undefined && <Etiqueta tom="destaque">Promoção</Etiqueta>}
    </>
  );
  return (
    <Linha
      primeira={primeira}
      brilho={brilho}
      refLinha={refLinha}
      controle={
        <span
          style={{
            position: "relative",
            display: "grid",
            justifyItems: "center",
            gap: 2,
            minWidth: 64,
            fontSize: 12,
            lineHeight: "16px",
            fontWeight: 600,
            color: cor.textoSuave,
          }}
        >
          <span style={{ position: "relative" }}>
            <Interruptor ligado={aVenda} />
            {toqueVenda !== undefined && <Toque em={toqueVenda} />}
          </span>
          {disponivel ? "À venda" : "Esgotado"}
        </span>
      }
    >
      <Miniatura nome={item.nome} foto={item.foto} />
      <TextoLinha nome={item.nome} detalhe={detalhe} />
    </Linha>
  );
}

function ListaItens({
  estado,
  refMonstro,
  refParaDividir,
}: {
  readonly estado: EstadoPagina;
  readonly refMonstro: Ref<HTMLDivElement>;
  readonly refParaDividir: Ref<HTMLHeadingElement>;
}) {
  const total = 17 + (estado.itemCriado ? 1 : 0);
  const esgotados = estado.vendaMonstro > 0.5 ? 0 : 1;
  const itemNovo: Item = { id: "novo", nome: novoItem.nome, preco: 39.9, foto: novoItem.foto };
  return (
    <>
      <BarraLista contagem={`${total} itens${esgotados ? ", 1 esgotado" : ""}`} botao="Novo item" />
      {cardapio.map((categoria, indice) => (
        <section key={categoria.nome}>
          <TituloGrupo titulo={categoria.nome} n={categoria.itens.length} primeiro={indice === 0} />
          <Cartao>
            {categoria.itens.map((item, i) => {
              const ehMonstro = item.id === "monstro";
              return (
                <LinhaItem
                  key={item.id}
                  item={item}
                  primeira={i === 0}
                  aVenda={ehMonstro ? estado.vendaMonstro : 1}
                  toqueVenda={ehMonstro ? estado.toques.venda : undefined}
                  refLinha={ehMonstro ? refMonstro : undefined}
                />
              );
            })}
          </Cartao>
          <AdicionarEm categoria={categoria.nome} />
        </section>
      ))}
      {estado.categoriaCriada && (
        <section>
          <TituloGrupo titulo={novaCategoria} n={estado.itemCriado ? 1 : 0} refTitulo={refParaDividir} />
          {estado.itemCriado && (
            <Cartao>
              <LinhaItem item={itemNovo} primeira aVenda={1} brilho={estado.brilhoItem} />
            </Cartao>
          )}
          <AdicionarEm categoria={novaCategoria} toque={estado.itemCriado ? undefined : estado.toques.adicionarEm} />
        </section>
      )}
    </>
  );
}

/* ---------- Aba Categorias ---------- */

function LinhaCategoria({
  nome,
  n,
  primeira,
  brilho,
}: {
  readonly nome: string;
  readonly n: number;
  readonly primeira: boolean;
  readonly brilho?: number;
}) {
  return (
    <Linha primeira={primeira} brilho={brilho} controle={<ChevronRight size={20} style={{ opacity: 0.5 }} />}>
      <TextoLinha nome={nome} detalhe={n === 1 ? "1 item" : `${n} itens`} />
    </Linha>
  );
}

function ListaCategorias({ estado }: { readonly estado: EstadoPagina }) {
  const n = cardapio.length + (estado.categoriaCriada ? 1 : 0);
  return (
    <>
      <BarraLista contagem={`${n} categorias`} botao="Nova categoria" toque={estado.toques.novaCategoria} />
      <p style={{ margin: "0 0 14px", color: cor.textoSuave, fontSize: 14, lineHeight: "20px" }}>
        As categorias separam o cardápio em seções, nesta ordem.
      </p>
      <Cartao>
        {cardapio.map((c, i) => (
          <LinhaCategoria key={c.nome} nome={c.nome} n={c.itens.length} primeira={i === 0} />
        ))}
        {estado.categoriaCriada && <LinhaCategoria nome={novaCategoria} n={0} primeira={false} brilho={estado.brilhoCategoria} />}
      </Cartao>
    </>
  );
}

/* ---------- Página inteira ---------- */

export function Pagina({
  estado,
  refConteudo,
  refMonstro,
  refParaDividir,
  rolagem,
}: {
  readonly estado: EstadoPagina;
  readonly refConteudo: Ref<HTMLDivElement>;
  readonly refMonstro: Ref<HTMLDivElement>;
  readonly refParaDividir: Ref<HTMLHeadingElement>;
  readonly rolagem: number;
}) {
  return (
    <div ref={refConteudo} style={{ position: "relative", padding: "16px 16px 96px", translate: `0px ${-rolagem}px` }}>
      <Topo />
      <Abas estado={estado} />
      <div style={{ opacity: estado.conteudoOpacidade }}>
        {estado.aba === "itens" ? (
          <ListaItens estado={estado} refMonstro={refMonstro} refParaDividir={refParaDividir} />
        ) : (
          <ListaCategorias estado={estado} />
        )}
      </div>
    </div>
  );
}
