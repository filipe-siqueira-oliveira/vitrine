/**
 * A tela inteira do celular: barra de status, barra do navegador e o painel.
 * O que aparece em cada momento sai do `roteiro.ts` (não é editável pela linha do
 * tempo do Studio: para mudar o ritmo, mude os segundos no roteiro).
 */
import { BatteryFull, CircleCheck, EllipsisVertical, Lock, Signal, Wifi } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { fonteBase } from "../fontes";
import { novaCategoria, novoItem } from "./dados";
import { FolhaCategoria, FolhaItem, Galeria, type CampoFocado } from "./Folhas";
import { Pagina, type Aba } from "./Pagina";
import { roteiro as r } from "./roteiro";
import { cor } from "./tema";
import { Arrasto, digitado, limitar, useTempo } from "./ui";

/** Altura útil da página (tela de 812 menos barra de status e do navegador). */
const ALTURA_PAGINA = 812 - 44 - 50;

/** Distância do elemento até o topo do conteúdo, ignorando a rolagem. */
function topoRelativo(el: HTMLElement, raiz: HTMLElement) {
  let y = 0;
  let atual: HTMLElement | null = el;
  while (atual && atual !== raiz) {
    y += atual.offsetTop;
    atual = atual.offsetParent as HTMLElement | null;
  }
  return y;
}

/**
 * Mede onde estão o "Monstro da chapa" e a categoria nova na página, para a rolagem
 * parar no lugar certo mesmo que algum nome quebre em duas linhas.
 */
function useMedidas() {
  const conteudo = useRef<HTMLDivElement>(null);
  const monstro = useRef<HTMLDivElement>(null);
  const paraDividir = useRef<HTMLHeadingElement>(null);
  const [medidas, setMedidas] = useState({ monstro: 0, paraDividir: 0 });
  const [, setFontesProntas] = useState(false);
  const { delayRender, continueRender } = useDelayRender();

  // Mede de novo quando as fontes terminam de carregar (elas mudam a altura das linhas).
  useEffect(() => {
    const espera = delayRender("Esperando as fontes para medir a página");
    document.fonts.ready.then(() => {
      setFontesProntas(true);
      continueRender(espera);
    });
  }, [delayRender, continueRender]);

  useLayoutEffect(() => {
    const raiz = conteudo.current;
    if (!raiz) return;
    const novo = {
      monstro: monstro.current ? topoRelativo(monstro.current, raiz) : medidas.monstro,
      paraDividir: paraDividir.current ? topoRelativo(paraDividir.current, raiz) : medidas.paraDividir,
    };
    if (novo.monstro !== medidas.monstro || novo.paraDividir !== medidas.paraDividir) setMedidas(novo);
  });

  return { conteudo, monstro, paraDividir, medidas };
}

function BarraStatus() {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 24px 0 36px",
        background: "#FFFFFF",
        fontSize: 15,
        fontWeight: 650,
      }}
    >
      <span>17:32</span>
      <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <Signal size={16} strokeWidth={2.8} />
        <Wifi size={16} strokeWidth={2.8} />
        <BatteryFull size={24} strokeWidth={1.8} />
      </span>
    </div>
  );
}

function BarraNavegador() {
  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: 0,
        right: 0,
        height: 50,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "0 8px 0 12px",
        background: "#FFFFFF",
        borderBottom: `1px solid ${cor.borda}`,
      }}
    >
      <div
        style={{
          flex: 1,
          height: 38,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          borderRadius: 19,
          background: "#EEF0F5",
          fontSize: 14,
          color: cor.textoSuave,
        }}
      >
        <Lock size={13} strokeWidth={2.4} />
        meucardapiofacil.vercel.app
      </div>
      <EllipsisVertical size={20} color={cor.textoSuave} />
    </div>
  );
}

/** Aviso rápido no pé da tela ("Categoria criada"). */
function Aviso({ texto, de, ate }: { readonly texto: string; readonly de: number; readonly ate: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < de || frame > ate) return null;
  const entrada = spring({ frame: frame - de, fps, config: { damping: 13, stiffness: 190 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 24,
        display: "flex",
        justifyContent: "center",
        padding: "0 16px",
        zIndex: 30,
        opacity: interpolate(frame, [ate - 6, ate], [1, 0], limitar),
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 16px 10px 12px",
          borderRadius: 999,
          background: cor.texto,
          color: cor.fundo,
          fontSize: 14,
          fontWeight: 600,
          lineHeight: "20px",
          boxShadow: "0 10px 30px -10px rgba(30, 33, 42, 0.45)",
          opacity: interpolate(frame - de, [0, 4], [0, 1], limitar),
          translate: `0px ${(1 - entrada) * 14}px`,
          scale: 0.96 + 0.04 * entrada,
        }}
      >
        <CircleCheck size={18} />
        <span>{texto}</span>
      </div>
    </div>
  );
}

export function TelaPainel() {
  const { frame: f, fps, q } = useTempo();
  const { conteudo, monstro, paraDividir, medidas } = useMedidas();
  const mola = (inicio: number, duracao: number) =>
    spring({ frame: f - inicio, fps, config: { damping: 200 }, durationInFrames: duracao });

  /* ----- Abas e rolagem ----- */
  const tCategorias = q(r.toqueAbaCategorias) + 3;
  const tItens = q(r.toqueAbaItens) + 3;
  const aba: Aba = f < tCategorias ? "itens" : f < tItens ? "categorias" : "itens";
  const ultimaTroca = f >= tItens ? tItens : f >= tCategorias ? tCategorias : null;
  const indicadorAba = interpolate(f, [tCategorias - 3, tCategorias + 4, tItens - 3, tItens + 4], [0, 1, 1, 0], {
    ...limitar,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });

  // Monstro no meio da tela; categoria nova o mais alto que a página deixa.
  const rolagemMonstro = Math.max(0, medidas.monstro - 300);
  const rolagemFim = Math.max(0, medidas.paraDividir - 545);
  const rolar = { ...limitar, easing: Easing.bezier(0.4, 0, 0.2, 1) };
  const rolagem =
    aba === "categorias"
      ? 0
      : f < tCategorias
        ? interpolate(
            f,
            [q(r.rolarAteMonstro[0]), q(r.rolarAteMonstro[1]), q(r.voltarAoTopo[0]), q(r.voltarAoTopo[1])],
            [0, rolagemMonstro, rolagemMonstro, 0],
            rolar,
          )
        : // Depois de criar o item, sobe mais um pouco para ele não ficar atrás do aviso.
          interpolate(
            f,
            [q(r.rolarAteFim[0]), q(r.rolarAteFim[1]), q(r.fecharFolhaItem) + 6, q(r.fecharFolhaItem) + 22],
            [0, rolagemFim, rolagemFim, rolagemFim + 90],
            rolar,
          );

  /* ----- O que já foi feito ----- */
  const fimCategoria = q(r.fecharFolhaCategoria);
  const fimItem = q(r.fecharFolhaItem);

  /* ----- Janela "Nova categoria" ----- */
  const folhaCategoria = mola(q(r.toqueNovaCategoria) + 3, 14) - mola(fimCategoria, 10);

  /* ----- Janela "Novo item" e galeria ----- */
  const folhaItem = mola(q(r.toqueAdicionarEm) + 3, 14) - mola(fimItem, 10);
  const galeria = mola(q(r.toqueEscolherFoto) + 4, 14) - mola(q(r.fecharGaleria), 10);
  const foto = f < q(r.fecharGaleria) + 2 ? "vazia" : f < q(r.fotoPronta) ? "preparando" : "pronta";
  const toquesCampos: [CampoFocado, number][] = [
    ["nome", q(r.toqueNomeItem)],
    ["preco", q(r.toquePreco)],
    ["descricao", q(r.toqueDescricao)],
  ];
  const foco: CampoFocado =
    f >= q(r.toqueCriarItem) ? null : (toquesCampos.filter(([, t]) => f >= t + 1).pop()?.[0] ?? null);
  const digitandoItem = [r.digitarNomeItem, r.digitarPreco, r.digitarDescricao].some(([a, b]) => f >= q(a) && f <= q(b) + 2);

  return (
    <div
      style={{
        position: "relative",
        width: 375,
        height: 812,
        overflow: "hidden",
        background: cor.fundo,
        color: cor.texto,
        fontFamily: fonteBase,
        fontSize: 16,
        lineHeight: 1.5,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <BarraStatus />
      <BarraNavegador />

      <div style={{ position: "absolute", top: 94, left: 0, right: 0, height: ALTURA_PAGINA, overflow: "hidden" }}>
        <Pagina
          refConteudo={conteudo}
          refMonstro={monstro}
          refParaDividir={paraDividir}
          rolagem={rolagem}
          estado={{
            aba,
            indicadorAba,
            conteudoOpacidade: ultimaTroca === null ? 1 : interpolate(f - ultimaTroca, [0, 6], [0.15, 1], limitar),
            vendaMonstro: interpolate(f, [q(r.toqueVenda), q(r.toqueVenda) + 5], [0, 1], {
              ...limitar,
              easing: Easing.bezier(0.2, 0.8, 0.2, 1),
            }),
            categoriaCriada: f >= fimCategoria,
            brilhoCategoria: interpolate(f, [fimCategoria + 4, fimCategoria + 10, fimCategoria + 55], [0, 1, 0], limitar),
            itemCriado: f >= fimItem,
            brilhoItem: interpolate(f, [fimItem + 4, fimItem + 10, fimItem + 70], [0, 1, 0], limitar),
            toques: {
              venda: q(r.toqueVenda),
              abaCategorias: q(r.toqueAbaCategorias),
              abaItens: q(r.toqueAbaItens),
              novaCategoria: q(r.toqueNovaCategoria),
              adicionarEm: q(r.toqueAdicionarEm),
            },
          }}
        />

        <FolhaCategoria
          progresso={folhaCategoria}
          nome={digitado(novaCategoria, f, q(r.digitarCategoria[0]), q(r.digitarCategoria[1]))}
          focado={f >= q(r.toqueNomeCategoria) + 1 && f < q(r.toqueCriarCategoria)}
          digitando={f >= q(r.digitarCategoria[0]) && f <= q(r.digitarCategoria[1]) + 2}
          carregando={f >= q(r.toqueCriarCategoria) + 2}
          toqueNome={q(r.toqueNomeCategoria)}
          toqueCriar={q(r.toqueCriarCategoria)}
        />

        <FolhaItem
          progresso={folhaItem}
          rolagem={interpolate(f, [q(r.rolarFolhaItem[0]), q(r.rolarFolhaItem[1])], [0, 215], rolar)}
          foto={foto}
          entradaFoto={interpolate(f, [q(r.fotoPronta), q(r.fotoPronta) + 8], [0, 1], limitar)}
          nome={digitado(novoItem.nome, f, q(r.digitarNomeItem[0]), q(r.digitarNomeItem[1]))}
          preco={digitado(novoItem.preco, f, q(r.digitarPreco[0]), q(r.digitarPreco[1]))}
          descricao={digitado(novoItem.descricao, f, q(r.digitarDescricao[0]), q(r.digitarDescricao[1]))}
          foco={foco}
          digitando={digitandoItem}
          carregando={f >= q(r.toqueCriarItem) + 2}
          toques={{
            escolherFoto: q(r.toqueEscolherFoto),
            nome: q(r.toqueNomeItem),
            preco: q(r.toquePreco),
            descricao: q(r.toqueDescricao),
            criar: q(r.toqueCriarItem),
          }}
        />

        <Aviso texto="Monstro da chapa: à venda" de={q(r.avisoVenda[0])} ate={q(r.avisoVenda[1])} />
        <Aviso texto="Categoria criada" de={q(r.avisoCategoria[0])} ate={q(r.avisoCategoria[1])} />
        <Aviso texto="Item criado. Já está no cardápio." de={q(r.avisoItem[0])} ate={q(r.avisoItem[1])} />

        {/* Dedo arrastando a tela nas rolagens */}
        <Arrasto de={q(r.rolarAteMonstro[0])} ate={q(r.rolarAteMonstro[1])} x={250} deY={560} ateY={330} />
        <Arrasto de={q(r.voltarAoTopo[0])} ate={q(r.voltarAoTopo[1])} x={250} deY={260} ateY={520} />
        <Arrasto de={q(r.rolarAteFim[0])} ate={q(r.rolarAteFim[1])} x={250} deY={600} ateY={180} />
        <Arrasto de={q(r.rolarFolhaItem[0])} ate={q(r.rolarFolhaItem[1])} x={280} deY={540} ateY={340} />
        <Arrasto de={fimItem + 6} ate={fimItem + 22} x={250} deY={500} ateY={410} />
      </div>

      <Galeria progresso={galeria} toqueFoto={q(r.toqueFoto)} escolhida={f >= q(r.toqueFoto) + 2} />
    </div>
  );
}
