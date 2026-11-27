/** Cardápio da Chapa do Tonho, igual ao `supabase/seed.sql` do site. */

export type Item = {
  readonly id: string;
  readonly nome: string;
  readonly preco: number;
  readonly foto?: string;
  readonly disponivel?: boolean;
  readonly promocional?: number;
};

export type Categoria = {
  readonly nome: string;
  readonly itens: readonly Item[];
};

export const cardapio: readonly Categoria[] = [
  {
    nome: "Smash burgers",
    itens: [
      { id: "smash-classico", nome: "Smash clássico", preco: 24, foto: "smash-classico.webp" },
      { id: "smash-duplo", nome: "Smash duplo", preco: 32, foto: "smash-duplo.webp", promocional: 27.9 },
      { id: "smash-bacon", nome: "Smash bacon", preco: 30, foto: "smash-bacon.webp" },
      { id: "smash-salada", nome: "Smash salada", preco: 26 },
      { id: "smash-vegetariano", nome: "Smash vegetariano", preco: 28 },
      { id: "monstro", nome: "Monstro da chapa", preco: 44, foto: "monstro-da-chapa.webp", disponivel: false },
    ],
  },
  {
    nome: "Combos",
    itens: [
      { id: "combo-classico", nome: "Combo clássico", preco: 38, foto: "combo-classico.webp", promocional: 32.9 },
      { id: "combo-casal", nome: "Combo casal", preco: 78, promocional: 64.9 },
    ],
  },
  {
    nome: "Porções",
    itens: [
      { id: "batata-rustica", nome: "Batata rústica", preco: 18, foto: "batata-rustica.webp" },
      { id: "batata-cheddar", nome: "Batata cheddar e bacon", preco: 26, foto: "batata-cheddar-bacon.webp" },
      { id: "onion-rings", nome: "Onion rings", preco: 22, foto: "onion-rings.webp" },
      { id: "nuggets", nome: "Nuggets (10 unidades)", preco: 19 },
    ],
  },
  {
    nome: "Bebidas",
    itens: [
      { id: "refri", nome: "Refrigerante lata", preco: 6 },
      { id: "suco", nome: "Suco natural", preco: 9 },
      { id: "milkshake", nome: "Milkshake de chocolate", preco: 18, foto: "milkshake-chocolate.webp" },
      { id: "agua", nome: "Água sem gás", preco: 4 },
    ],
  },
  {
    nome: "Sobremesas",
    itens: [{ id: "brownie", nome: "Brownie com sorvete", preco: 16, foto: "brownie-com-sorvete.webp" }],
  },
];

/** O que o Tonho cadastra durante o vídeo. */
export const novaCategoria = "Para dividir";

export const novoItem = {
  nome: "Balde de batata cheddar",
  preco: "39,90",
  descricao: "Batata rústica, cheddar e bacon. Serve 3.",
  foto: "batata-cheddar-bacon.webp",
} as const;

/** Fotos que aparecem na galeria do celular (a segunda é a escolhida). */
export const galeria = [
  "smash-duplo.webp",
  "batata-cheddar-bacon.webp",
  "combo-classico.webp",
  "onion-rings.webp",
  "milkshake-chocolate.webp",
  "smash-bacon.webp",
  "brownie-com-sorvete.webp",
  "batata-rustica.webp",
  "monstro-da-chapa.webp",
  "smash-classico.webp",
  "onion-rings.webp",
  "combo-classico.webp",
] as const;

/** 24.9 → "R$ 24,90" */
export const formatarPreco = (valor: number) => `R$ ${valor.toFixed(2).replace(".", ",")}`;

/** "Smash salada" → "SS" (selo do item sem foto, igual ao site) */
export function iniciais(nome: string): string {
  const ignorar = new Set(["de", "da", "do", "das", "dos", "e", "&"]);
  const palavras = nome.split(/\s+/).filter((p) => p && !ignorar.has(p.toLowerCase()));
  const letras = (palavras.length > 1 ? [palavras[0], palavras[palavras.length - 1]] : palavras).map((p) =>
    p.charAt(0).toUpperCase(),
  );
  return letras.join("") || "•";
}
