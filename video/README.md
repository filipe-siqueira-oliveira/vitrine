# Vídeo do painel (Chapa do Tonho)

Vídeo vertical (1080 × 1920, 35 s) mostrando o painel do lojista no celular: o Tonho liga o
"À venda" do Monstro da chapa, cria a categoria "Para dividir" e cadastra o "Balde de batata
cheddar" com foto. Feito com [Remotion](https://www.remotion.dev) (vídeo escrito em React).

A tela do celular **não é uma gravação**: é o painel redesenhado, com as mesmas cores, textos
e fotos do site. Por isso fica nítida e dá para mudar qualquer coisa.

## Comandos (rode dentro da pasta `video/`)

| Para…                                | Comando                                                              |
| ------------------------------------ | -------------------------------------------------------------------- |
| Instalar (só na primeira vez)        | `npm i`                                                              |
| Abrir o editor no navegador (Studio) | `npm run dev`                                                        |
| Gerar o arquivo .mp4                 | `npx remotion render PainelChapaDoTonho out/painel-chapa-do-tonho.mp4` |

O arquivo pronto fica em `video/out/` (essa pasta não vai para o GitHub).

## Onde mudar cada coisa

- **Legendas, textos da abertura e do fechamento, cores de fundo:** dá para mudar direto no
  Studio, clicando no elemento. Ou nos arquivos `src/cenas/`.
- **Ritmo da demonstração** (quando cada toque acontece, velocidade de digitação, quanto tempo
  o aviso fica na tela): `src/painel/roteiro.ts`, em segundos. O toque, o som e a tela andam juntos.
- **O que o Tonho digita** (nome da categoria, do item, preço, descrição) e o cardápio da loja:
  `src/painel/dados.ts`.
- **Visual das telas do painel:** `src/painel/` (cópia das medidas de `src/components/lojista/`
  do site). Se o painel do site mudar, este vídeo não muda sozinho.

## Licença

O Remotion é gratuito para empresas de até 3 pessoas. Acima disso, precisa de licença:
https://www.remotion.dev/docs/license
