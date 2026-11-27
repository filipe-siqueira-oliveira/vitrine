/**
 * ROTEIRO DA DEMONSTRAÇÃO
 *
 * Quando cada coisa acontece na tela do celular, em SEGUNDOS contados a partir do
 * começo da cena "Demonstração". Para deixar um passo mais lento ou mais rápido,
 * mude os números aqui: o toque, o som e a reação da tela andam juntos.
 *
 * [início, fim] = coisas que duram um tempo (rolar a tela, digitar, aviso na tela).
 */
export const roteiro = {
  // 1. Liga o "À venda" do Monstro da chapa
  rolarAteMonstro: [1.0, 1.7],
  toqueVenda: 2.3,
  avisoVenda: [2.5, 4.4],
  voltarAoTopo: [4.4, 5.0],

  // 2. Cria a categoria "Para dividir"
  toqueAbaCategorias: 5.4,
  toqueNovaCategoria: 6.5,
  toqueNomeCategoria: 7.3,
  digitarCategoria: [7.5, 8.6],
  toqueCriarCategoria: 9.3,
  fecharFolhaCategoria: 9.8,
  avisoCategoria: [10.0, 11.8],

  // 3. Cadastra o "Balde de batata cheddar" com foto
  toqueAbaItens: 12.1,
  rolarAteFim: [12.7, 13.9],
  toqueAdicionarEm: 14.4,
  toqueEscolherFoto: 15.5,
  toqueFoto: 16.7,
  fecharGaleria: 16.9,
  fotoPronta: 17.25,
  toqueNomeItem: 17.7,
  digitarNomeItem: [17.9, 19.2],
  toquePreco: 19.6,
  digitarPreco: [19.8, 20.3],
  toqueDescricao: 20.7,
  digitarDescricao: [20.9, 22.5],
  rolarFolhaItem: [22.8, 23.4],
  toqueCriarItem: 23.9,
  fecharFolhaItem: 24.5,
  avisoItem: [24.7, 27.2],
} as const;

/** Toques na tela que fazem barulho de clique. */
export const toquesComClique = [
  roteiro.toqueAbaCategorias,
  roteiro.toqueNovaCategoria,
  roteiro.toqueNomeCategoria,
  roteiro.toqueCriarCategoria,
  roteiro.toqueAbaItens,
  roteiro.toqueAdicionarEm,
  roteiro.toqueEscolherFoto,
  roteiro.toqueFoto,
  roteiro.toqueNomeItem,
  roteiro.toquePreco,
  roteiro.toqueDescricao,
  roteiro.toqueCriarItem,
] as const;

/** Janelas que sobem de baixo (som de "vush"). */
export const janelasAbrindo = [roteiro.toqueNovaCategoria, roteiro.toqueAdicionarEm, roteiro.toqueEscolherFoto] as const;
