# Meu Cardápio Fácil by Filipe

Cardápios e catálogos digitais para pequenos negócios que vendem pelo Instagram e WhatsApp.
Cada loja ganha um link (ex.: `meucardapiofacil.vercel.app/chapa-do-tonho`). Lá, o cliente vê os
itens, monta o pedido e envia tudo pronto e formatado para o WhatsApp da loja.

> **Resumo do dia a dia:** você edita tudo no **Table Editor do Supabase**, as mudanças aparecem
> no site em **até 1 minuto**, e o controle de clientes e pagamentos fica em
> **`/controle`**.

---

## Índice

1. [Avisos importantes (leia primeiro)](#1-avisos-importantes-leia-primeiro)
2. [Como as peças se encaixam](#2-como-as-peças-se-encaixam)
3. [Rodar no seu computador](#3-rodar-no-seu-computador)
4. [Criar o projeto no Supabase (nuvem)](#4-criar-o-projeto-no-supabase-nuvem)
5. [Variáveis de ambiente](#5-variáveis-de-ambiente)
6. [Subir na Vercel pela primeira vez](#6-subir-na-vercel-pela-primeira-vez)
7. [Tarefas do dia a dia](#7-tarefas-do-dia-a-dia)
8. [Resolvendo problemas](#8-resolvendo-problemas)
9. [Comandos úteis](#9-comandos-úteis)
10. [Organização do código](#10-organização-do-código)
11. [Próximos passos (já preparados)](#11-próximos-passos-já-preparados)

---

## 1. Avisos importantes (leia primeiro)

- **Deixe o repositório do GitHub PRIVADO.**
- **Nunca envie o arquivo `.env.local` para o GitHub.** Ele já está no `.gitignore`. Se um dia ele
  for enviado sem querer, troque as chaves no Supabase na mesma hora.
- **A chave secreta do Supabase** (`sb_secret_...`, a antiga `service_role`) fica **só no seu
  computador**, para os scripts. Ela **não** vai para a Vercel e **não** aparece no código do site.
- **O plano gratuito da Vercel (Hobby) não permite uso comercial.** Quando começar a cobrar seus
  clientes, passe para o plano **Pro**.
- **O plano gratuito do Supabase pausa projetos sem nenhum acesso por 7 dias.** Enquanto estiver
  pausado, as páginas das lojas dão erro. O **despertador** evita isso: todo dia, por volta das 6h,
  a Vercel abre `/api/despertador`, que faz uma leitura pequena no banco (configurado em
  `vercel.json`, sem precisar mexer em nada). Se mesmo assim as lojas derem erro, entre no painel
  do Supabase: se o projeto aparecer como pausado, clique em **Restore** e espere uns 2 minutos.

---

## 2. Como as peças se encaixam

```
Cliente no celular ──► meucardapiofacil.vercel.app/<loja>   (Vercel, página guardada em cache)
                                  │  atualiza sozinha em até 60 s
                                  ▼
               Supabase: tabelas + fotos   (o público só enxerga lojas ativas)
                                  ▲
Você ──► Table Editor do Supabase (cardápios)
Você ──► /controle (login por link no e-mail) ──► pagamentos, ativar/desativar
```

**Tabelas** (todas em português, no Table Editor):

| Tabela | O que guarda | Pública? |
|---|---|---|
| `lojas` | perfil e configurações de cada cardápio (nome, cores, WhatsApp, modo, mensagens, textos do pedido…) | sim, só lojas ativas |
| `categorias` | categorias de cada loja (opcional) | sim |
| `itens` | itens do cardápio (só o nome é obrigatório) | sim, só os visíveis |
| `clientes` | **seu controle**: ativo, mensalidade, vencimento, responsável, gratuita | **não** |
| `pagamentos` | um registro por mensalidade recebida | **não** |
| `painel_clientes` | situação de cada cliente no mês (só leitura) | **não** |
| `administradores` | quem pode entrar no `/controle` | **não** |
| `membros_loja` | quem edita cada loja pelo painel `/minha-loja` (preenchida pelo `npm run lojista`) | **não** |
| `assinaturas`, `eventos_pagamento` | preparadas para a cobrança automática (vazias) | **não** |

Duas regras deixam a edição fácil:

- Nas tabelas `categorias`, `itens`, `clientes` e `pagamentos`, a coluna **`loja`** guarda o
  **endereço da loja** (ex.: `chapa-do-tonho`), e não um código estranho.
- No item, a coluna **`categoria`** guarda o **nome** da categoria (ex.: `Smash burgers`).
  Se você renomear uma loja ou categoria, tudo que depende dela acompanha sozinho.

---

## 3. Rodar no seu computador

Isso é opcional para o dia a dia, mas útil para testar mudanças sem mexer no site de verdade.

**Precisa ter instalado:** [Node.js 20 ou mais novo](https://nodejs.org) e
[Docker Desktop](https://www.docker.com/products/docker-desktop/) (aberto).

```bash
npm install                 # instala as dependências (só na primeira vez)
npm run db:iniciar          # liga o Supabase local (a primeira vez demora: baixa ~2 GB)
```

Crie o arquivo `.env.local` copiando o `.env.example` e preencha com os dados que o comando
abaixo mostra (`API_URL`, `PUBLISHABLE_KEY` e `SECRET_KEY`):

```bash
npx supabase status
```

Depois:

```bash
npm run db:resetar          # cria as tabelas + as 3 lojas de demonstração + fotos
npm run dev                 # abre o site em http://localhost:3000
```

- Lojas de demonstração: `http://localhost:3000/chapa-do-tonho`, `/ponto-de-acucar` e `/bolos-da-marieta`
- Table Editor local: `http://127.0.0.1:54323`
- Para entrar no controle local: rode `npm run admin -- seu@email.com`, abra
  `http://localhost:3000/entrar` e pegue o link na "caixa de e-mails de teste":
  `http://127.0.0.1:54324` (no computador os e-mails não são enviados de verdade).

---

## 4. Criar o projeto no Supabase (nuvem)

1. Crie uma conta em [supabase.com](https://supabase.com) e clique em **New project**.
   - **Region:** South America (São Paulo).
   - Anote a **senha do banco** num lugar seguro.
2. No seu computador, conecte a pasta do projeto ao Supabase:
   ```bash
   npx supabase login
   npx supabase link --project-ref SEU_PROJECT_REF
   ```
   O *project ref* é o código que aparece no endereço do painel:
   `supabase.com/dashboard/project/`**`abcdxyz...`**.
3. Crie as tabelas, regras de segurança, o bucket de fotos **e** as lojas de demonstração:
   ```bash
   npx supabase db push --remote --include-seed
   ```
   (Sem `--include-seed`, cria só a estrutura, sem as lojas de demonstração.)
4. Em **Project Settings → API Keys**, copie a **Publishable key** e a **Secret key**, e coloque
   no seu `.env.local` junto com a URL do projeto (veja a [seção 5](#5-variáveis-de-ambiente)).
5. Envie as fotos das lojas de demonstração:
   ```bash
   npm run seed:fotos
   ```
6. **Configure o login** em **Authentication**:
   - **Sign In / Providers:** deixe o Email ligado e, em **User Signups**, **desligue**
     *"Allow new users to sign up"*, para que só você consiga entrar.
   - **URL Configuration:** em *Site URL*, coloque o endereço do site (ex.: `https://meucardapiofacil.vercel.app`).
     Em *Redirect URLs*, adicione o mesmo endereço seguido de `/**` (ex.: `https://meucardapiofacil.vercel.app/**`).
   - **Não precisa mexer no modelo de e-mail.** O login usa o e-mail padrão do Supabase, e o link
     funciona em qualquer aparelho (pode pedir no computador e abrir no celular).
   - O e-mail padrão do Supabase **só entrega para membros da sua equipe no Supabase** e tem limite de
     poucos envios por hora. Por isso, o administrador deve usar o mesmo e-mail da conta do Supabase.
     Se um dia quiser outros e-mails, configure um SMTP próprio em **Emails → SMTP Settings** (ex.: Gmail
     com senha de app ou Resend). Aí dá para usar o modelo em português de
     [`supabase/templates/link-magico.html`](supabase/templates/link-magico.html).
7. Cadastre-se como administrador:
   ```bash
   npm run admin -- seu@email.com
   ```

> **Recriar o banco do zero:** é só repetir o passo 3 num projeto novo. As *migrations* (pasta
> `supabase/migrations`) descrevem tudo: tabelas, regras de segurança, índices e bucket de fotos.

---

## 5. Variáveis de ambiente

| Variável | Para quê | Onde colocar | Secreta? |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | endereço do projeto Supabase | `.env.local` **e** Vercel | não |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chave pública (`sb_publishable_...`) | `.env.local` **e** Vercel | não |
| `NEXT_PUBLIC_SITE_URL` | `https://meucardapiofacil.vercel.app` (sem `/` no final) | `.env.local` **e** Vercel | não |
| `REVALIDATE_SECRET` | senha da atualização na hora (invente um texto longo) | `.env.local` **e** Vercel | **sim** |
| `PROVEDOR_PAGAMENTO` | `manual` (por enquanto) | Vercel (opcional) | não |
| `SUPABASE_SECRET_KEY` | chave secreta (`sb_secret_...`), usada **só pelos scripts** | **só** no `.env.local` | **SIM** |

---

## 6. Subir na Vercel pela primeira vez

1. **GitHub:** crie um repositório **privado** e envie o projeto:
   ```bash
   git add -A
   git commit -m "Primeira versão"
   git remote add origin https://github.com/SEU-USUARIO/meucardapiofacil.git
   git push -u origin main
   ```
2. **Vercel:** em [vercel.com](https://vercel.com), clique em **Add New → Project**, escolha o
   repositório e, antes do primeiro deploy, abra **Environment Variables** e adicione as variáveis
   marcadas com "Vercel" na tabela acima. **Não adicione a `SUPABASE_SECRET_KEY`.**
3. Clique em **Deploy**. Em ~1 minuto o site está no ar num endereço `*.vercel.app`.
4. **Domínio:** em **Settings → Domains**, adicione o seu domínio próprio, quando tiver um (ex.: `meucardapiofacil.com.br`), e siga as instruções
   de DNS no site onde você comprou o domínio (Registro.br etc.).
5. Pronto: **a cada `git push`, a Vercel publica sozinha a nova versão.**

### Atualização na hora (opcional)

Por padrão, cada cardápio se atualiza sozinho em até 60 segundos. Se quiser que a mudança apareça
**na hora**, no Supabase vá em **Database → Webhooks → Create a new hook** e crie um para cada tabela
(`lojas`, `categorias`, `itens`, `clientes`):

- **Events:** Insert, Update e Delete
- **Type:** HTTP Request, **Method:** POST
- **URL:** `https://meucardapiofacil.vercel.app/api/revalidar`
- **HTTP Headers:** `x-segredo` = o valor de `REVALIDATE_SECRET`

Para atualizar uma loja manualmente, abra no navegador:
`https://meucardapiofacil.vercel.app/api/revalidar?loja=NOME-DA-LOJA&segredo=SEU_REVALIDATE_SECRET`

---

## 7. Tarefas do dia a dia

> No Supabase, o **Table Editor** fica no menu da esquerda (ícone de tabela). Clique na tabela,
> dê dois cliques numa célula para editar e pressione Enter para salvar. Para criar uma linha,
> use **Insert → Insert row**.

### Cadastrar uma loja nova

```bash
npm run nova-loja
```

O script faz algumas perguntas (só o **nome** e o **WhatsApp** são obrigatórios). Ele cria a loja,
cria o registro dela no controle de clientes e mostra o link. Depois:

1. **Categorias (opcional):** na tabela `categorias`, crie uma linha por categoria com
   `loja` = endereço da loja, `nome` e `ordem` (1, 2, 3…). Sem categorias, o cardápio vira uma lista única.
2. **Itens:** na tabela `itens`, uma linha por item: `loja`, `nome` e, se quiser, `categoria`
   (nome exato), `preco`, `descricao` e `ordem`.
3. **Fotos e logo:** veja abaixo.
4. **QR code:** `npm run qrcode -- endereco-da-loja`.

Também dá para criar direto no Table Editor, inserindo uma linha em `lojas`. O registro em
`clientes` é criado sozinho.

### Prévia para vender (loja que ainda não é cliente)

Para mandar no direct o cardápio pronto de uma loja que você quer conquistar, crie a loja
normalmente e marque `demonstracao` = **true** na tabela `lojas`. Enquanto estiver marcada:

- a página **não aparece no Google**;
- aparece no topo um aviso discreto: "Prévia de demonstração. Ainda não é o cardápio oficial da loja.";
- toda mensagem enviada pelo WhatsApp começa com _"(Teste pela prévia do cardápio digital)"_, para
  a equipe da loja não preparar um pedido de teste por engano;
- a loja **não aparece no /controle** (ainda não é cliente, não entra na cobrança).

**Mostre só uma amostra.** Para a loja não usar a prévia de graça, deixe visíveis só uns 10 a 15
itens (as promoções e um ou dois por categoria) e desligue `visivel` nos outros. Itens escondidos não
aparecem para ninguém, e o fim da página avisa que a prévia mostra só parte do cardápio. Além disso,
toda mensagem chega marcada como teste, então ela não serve como cardápio oficial.

**Fechou negócio?** Ligue `visivel` de novo nos itens escondidos, mude `demonstracao` para **false** e, na tabela `clientes`, ajuste
`data_inicio` para o dia em que ele começou a pagar (e preencha `responsavel`).
**Não quis?** Apague a loja na tabela `lojas` (categorias, itens e o registro em `clientes` vão
junto) e apague a pasta dela em **Storage → cardapios**. Não deixe a marca de outra pessoa no ar
sem autorização.

### Dar ao lojista o painel dele (/minha-loja)

Cada lojista pode editar o próprio cardápio pelo celular: preços, fotos, descrições, ordem dos
itens, esgotado, promoções, categorias, os dados da loja (horário, endereço, WhatsApp, entrega,
formas de pagamento e logo), a **aparência** (estilo, cores e jeito de pedir, com prévia) e as
**mensagens e textos** (o que vai para o WhatsApp e as perguntas do pedido, com prévia). Muda no
cardápio na hora.

**Prévia em tudo, antes de salvar.** No computador, ao lado de cada aba (itens, categorias, dados
da loja, aparência) e dentro da janela de editar item fica um celular com o cardápio de verdade, que
muda enquanto o lojista digita, antes de salvar. Dá para trocar entre "Celular" e "Computador" e, no
item, entre "Na lista" e "Aberto" (a janela que o cliente vê ao tocar). Em dados da loja, mexer em
entrega ou pagamento mostra o formulário do pedido. No celular não cabe ao lado: aparece o botão
**Ver como fica**, que abre a prévia na tela toda. A prévia é só para o lojista: os clientes não
veem nada até ele salvar, e o carrinho de teste da prévia não se mistura com o de verdade.

**Aba Início.** É a primeira tela do painel: o link do cardápio com botões de **Copiar link**,
**Compartilhar** e **Abrir cardápio**, a lista **O que falta** (WhatsApp, itens, fotos, logo, descrição
e horário, entrega ou retirada, endereço, formas de pagamento e chave Pix), cada passo com um botão
**Fazer** que leva à aba certa, os números do dia (à venda, esgotados, em promoção) e **Onde mudar cada
coisa**. Cada aba tem, embaixo dos botões das abas, uma frase dizendo para que ela serve.

**Mudar a ordem.** Em **Itens** (dentro de cada categoria) e em **Categorias**, o botão **Mudar ordem**
mostra os pontinhos ⋮⋮ para arrastar com o dedo ou o mouse, e setas para subir/descer. Muda no
cardápio na hora. Os itens em promoção continuam aparecendo também no topo do cardápio, nos destaques.

**Aviso de "Sair sem salvar?".** Se o lojista mexeu em algo e não salvou (dados da loja, aparência,
mensagens, ou a janela de um item ou categoria), trocar de aba, fechar a janela ou sair da conta
pergunta antes. Fechar ou recarregar a página mostra o aviso do próprio navegador. Quando não há nada
para salvar, o botão mostra **Tudo salvo**.

```bash
npm run lojista -- chapa-do-tonho email@do-lojista.com
```

O script cria a conta com uma senha fácil de digitar e mostra uma **mensagem pronta para mandar
pelo WhatsApp** com o link de entrada (`/entrar`), o e-mail e a senha. Outros usos:

- **Esqueceu a senha?** Rode o mesmo comando de novo: gera uma senha nova.
- **Quer escolher a senha?** `npm run lojista -- chapa-do-tonho email@x.com --senha minha-senha`
- **Tirar o acesso:** `npm run lojista -- chapa-do-tonho email@x.com --remover`
- **Ver quem tem acesso:** `npm run lojista -- chapa-do-tonho`

O que fica **só com você** (Table Editor e `/controle`): endereço da loja (slug), a marcação de
prévia, ligar/desligar a loja e tudo de cobrança (mensalidade, "gratuita para sempre"). O banco
bloqueia o lojista nessas colunas, e ele nunca vê o seu controle nem as outras lojas.

**Você também usa o painel:** no `/controle`, cada loja tem o botão **Editar cardápio** (você, como
administrador, edita todas). Bem mais fácil que o Table Editor para o dia a dia.

> Os lojistas entram com **senha** porque o e-mail gratuito do Supabase só chega para os membros
> da sua equipe. Quando você tiver domínio próprio e um serviço de e-mail (ex: Resend), dá para
> oferecer o link por e-mail a eles também.

### Trocar um preço

Tabela `itens` → encontre o item (use o **Filter** por `loja`) → edite a coluna `preco`.
Use ponto para os centavos: `24.90`. **Preço vazio** = aparece "Sob consulta" e, no pedido,
"a combinar".

### Colocar fotos (e o logo)

1. Junte as fotos numa pasta. Dica: **dê a cada foto o nome do item**, por exemplo `X-Bacon.jpg`.
   Para o logo, use o nome `logo.jpg` (ou `.png`).
2. Rode:
   ```bash
   npm run fotos -- endereco-da-loja ~/Downloads/fotos-da-loja
   ```
3. O script reduz cada foto para ~800 px e 100–200 KB, envia para a pasta da loja no Storage e
   **liga a foto ao item de mesmo nome** sozinho. Se não achar o item, ele mostra o nome do arquivo
   para você colar na coluna `foto`.

**Para trocar uma foto,** envie com um **nome novo** (ex.: `X-Bacon 2.jpg`). Fotos com o mesmo nome
podem continuar aparecendo antigas por algumas horas, por causa do cache.

A coluna `foto` (e `logo`) aceita só o nome do arquivo (`x-bacon.webp`) ou um link completo
(`https://...`). Item sem foto fica bonito do mesmo jeito.

Na janela do item a foto aparece **deitada (4:3)**, cortando o que sobra em cima e embaixo. O cliente
toca na foto para vê-la **inteira em tela cheia** (pinça para ampliar no celular). Por isso, numa
foto em pé (ex.: uma cesta), deixe o produto **no meio** da foto: é o meio que aparece na janela.

**Aba do navegador.** O título da aba é o nome da loja ("Nome da loja | Cardápio") e o ícone é o
**logo da loja em miniatura**, num círculo. Sem logo, aparecem as iniciais na cor da loja. O mesmo
ícone vai para a tela inicial do celular quando o cliente salva o cardápio lá. É gerado sozinho
(`src/app/[slug]/icon.tsx` e `apple-icon.tsx`) e muda quando o logo, o nome ou a cor mudam. O resto do
site usa o ícone padrão (`public/favicon.ico`).

### Marcar promoção

- **Pelo painel (o jeito fácil):** toque no item → ligue **Em promoção** → digite o **desconto em %**
  (o preço da promoção se calcula sozinho) ou o **preço na promoção** (o % se calcula sozinho). Logo
  abaixo aparece a **prévia** de como fica no cardápio: preço novo, preço antigo riscado e a etiqueta
  "−10%".
- **Pela tabela:** `itens` → marque `promocao` e preencha `preco_promocional`.

O item aparece nos **cupons de promoção** no topo, com o preço antigo riscado. Se o item não tiver
`preco`, aparece só o promocional. Para encerrar, desligue a promoção.

### Opções no item (ex.: suco ou espumante)

Quando o cliente precisa escolher algo no item, como a bebida da cesta, o tamanho do açaí ou o
sabor do bolo, use as **opções** em vez de criar um item para cada variação. Cada grupo de
opções (ex.: "Bebida") tem as suas escolhas (ex.: "Suco de uva" e "Mini espumante"), e o
cliente escolhe **uma** em cada grupo. Uma escolha pode custar a mais (ex.: + R$ 10,00).

- **Pelo painel (o jeito fácil):** `/minha-loja/<loja>` → toque no item → seção **Opções** →
  **Adicionar grupo de opções**. Vale para você e para o lojista.
- **No cardápio:** o item mostra **"a partir de"** quando alguma escolha custa mais. Ao tocar no
  item (ou no **+**), a janela mostra as escolhas, a primeira de cada grupo já vem marcada, e o
  total atualiza na hora. Num grupo em que alguma escolha custa a mais, todas mostram o valor
  (inclusive "+ R$ 0,00"), para ficar claro que é uma **ou** outra. No pedido e na mensagem do
  WhatsApp, as escolhas aparecem embaixo do item, por exemplo `Bebida: Mini espumante · Panetone: Mini chocotone`.
- **No Table Editor:** coluna `opcoes` da tabela `itens`, em formato JSON (vazio = sem opções):
  `[{"titulo": "Bebida", "escolhas": [{"nome": "Suco de uva"}, {"nome": "Mini espumante", "acrescimo": 10}]}]`.
  Se o formato estiver errado, o item some do cardápio (para não vender com preço errado) e
  aparece em **"Problemas nos dados"** no `/controle`.
- No modo **direto** (tocar no item abre o WhatsApp), as opções não aparecem: escreva as
  variações na descrição.
- Se a loja mudar as opções de um item que um cliente já tinha no carrinho, esse item sai do
  pedido com um aviso, e o cliente escolhe de novo.

### Esgotado / esconder um item

- `disponivel` desmarcado → aparece como **Esgotado** e não pode ser pedido.
- `visivel` desmarcado → **some** do cardápio, sem apagar.

### Mudar as mensagens do WhatsApp e os textos do pedido

**Pelo painel (com prévia):** `/minha-loja/<loja>` → aba **Mensagens e textos**. O lojista também
pode. Ao lado de cada mensagem aparece um balão do WhatsApp com um pedido de exemplo (montado com
os itens da própria loja), mudando enquanto digita. Os botões **"+ nome da loja"**, **"+ nome do
cliente"** etc. colocam a informação na mensagem; na tela ela aparece como `{nome da loja}` e no
banco é gravada como `{loja}`.

Na mesma aba ficam as **perguntas do pedido**: para cada campo (nome, entrega ou retirada,
endereço, pagamento, troco, data, observações e a observação do item) dá para mudar a pergunta, o
texto de exemplo (o cinza, dentro do campo) e a explicação embaixo dele, vendo o campo como o
cliente vê. Ficam na coluna `textos` (só o que mudou; os padrões estão em
[`src/domain/textos.ts`](src/domain/textos.ts)).

**Pelo Table Editor:** tabela `lojas`, colunas abaixo. **Vazio (NULL) = usa a mensagem padrão**
(definida em [`src/lib/whatsapp/mensagens-padrao.ts`](src/lib/whatsapp/mensagens-padrao.ts)).
Texto vazio (`''`) = a loja não quer essa mensagem (ex.: sem o "Obrigado!" no fim).

| Coluna | Quando é usada | Variáveis |
|---|---|---|
| `msg_item` | modo direto, ao tocar num item | `{loja}` `{item}` `{preco}` `{categoria}` |
| `msg_pedido_inicio` | primeira linha do pedido | `{loja}` `{cliente}` |
| `msg_pedido_fim` | última linha do pedido | `{loja}` `{cliente}` |
| `msg_contato` | botão de WhatsApp geral | `{loja}` |

**Truque dos colchetes:** o que estiver entre `[ ]` só aparece se a variável de dentro tiver valor.
Por exemplo, `Tenho interesse em: {item}[ - {preco}]` vira
`Tenho interesse em: Bolo - R$ 120,00`, ou só `Tenho interesse em: Bolo` quando não há preço.

### Trocar o modo de pedido

**Pelo painel:** aba **Aparência** → "Como o cliente faz o pedido" (o lojista também pode).
Ou na tabela `lojas` → coluna `modo_pedido`:

- `carrinho`: o cliente monta o pedido, preenche um formulário curto e envia tudo formatado.
- `direto`: cada item abre o WhatsApp com uma mensagem sobre aquele item. É bom para lojas "sob
  consulta".

No modo carrinho, ajuste também `aceita_entrega`, `aceita_retirada`, `taxa_entrega` (vazio = "a
combinar"), `aceita_pix`, `aceita_dinheiro`, `aceita_cartao`, `chave_pix` e `pede_data` (o campo
"data desejada", bom para encomendas).

### Escolher o estilo (vibrante ou elegante)

**Pelo painel (com prévia):** entre em `/minha-loja/<loja>` → aba **Aparência** (o lojista também
pode). Escolha o estilo, as duas cores (tocando na paleta ou em "Escolher outra cor"; o código
`#RRGGBB` fica em "Tenho o código da cor") e o jeito de pedir, e veja a página real da loja numa
moldura de celular ou de computador, mudando a cada clique. Os clientes só veem a mudança quando
você toca em **Salvar aparência**. "Desfazer" volta para o que está no ar.

Também dá para trocar no Table Editor, na coluna `estilo` da tabela `lojas` (lista para escolher).
Os dois estilos:

- **vibrante** (padrão): faixa colorida no topo, letra de letreiro, promoções em cupons
  destacáveis. Para lanchonete, açaí, pastelaria, hamburgueria popular.
- **elegante**: topo calmo e centralizado, títulos com serifa, itens com pontilhado até o preço
  (como cardápio impresso), promoções em cartões discretos. A cor de destaque aparece só no
  essencial. Para doceria, confeitaria, café, bistrô, hamburgueria artesanal.

As cores da loja valem para os dois. A demonstração `ponto-de-acucar` usa o elegante, e as outras, o vibrante.

### Trocar as cores

Pelo painel, na aba **Aparência** (ver acima). Ou na tabela `lojas` → `cor_principal` (faixa do topo) e `cor_destaque` (botões, cupons, barra do pedido;
vazio = usa a principal). Formato `#RRGGBB`, por exemplo `#E4572E`. O site calcula sozinho os
temas claro e escuro e garante que o texto fique legível sobre qualquer cor.

### Ativar ou desativar um cliente

- **Pelo `/controle`:** use a chave **"Cardápio no ar"** no cartão do cliente. A mudança vale na hora.
- **Pelo Table Editor:** tabela `clientes` → coluna `ativo`.

Loja desativada mostra uma página neutra, **"Cardápio indisponível no momento"**, sem dizer o motivo.

### Registrar um pagamento

- **Pelo `/controle`:** botão **Registrar pagamento** no cartão do cliente. Já vem preenchido com a
  mensalidade, a data de hoje e o mês certo.
- **Pelo Table Editor:** tabela `pagamentos` → nova linha com `loja` e `mes_referencia` (qualquer dia
  do mês). Valor vazio = usa a mensalidade.

**Como a situação é calculada:** fica **em dia** quem tem pagamento no mês atual. **Vence logo**
quer dizer que vence em até 5 dias. **Atrasado** quer dizer que o vencimento já passou. O botão
**Cobrar** abre o WhatsApp do responsável com um lembrete educado já escrito. Errou um pagamento?
Apague a linha na tabela `pagamentos`.

### Loja gratuita para sempre (não paga mensalidade)

No `/controle`, no cartão da loja, ligue **Gratuita para sempre** e confirme. A loja:

- nunca aparece como **atrasada** nem **vence logo**, e ganha a etiqueta "Gratuita para sempre";
- não tem os botões **Registrar pagamento** e **Cobrar**;
- não entra no **previsto do mês** nem no **falta receber**;
- continua no ar normalmente (e pode sair do ar pelo mesmo botão de sempre).

Para voltar a cobrar, desligue a mesma opção: ela volta com a mensalidade e o dia de vencimento que
já tinha. Pelo Table Editor: tabela `clientes` → coluna `gratuita`. Só você (administrador) muda isso.

### Gerar QR code para o balcão

```bash
npm run qrcode -- endereco-da-loja      # uma loja
npm run qrcode -- --todas               # todas
```

Os arquivos vão para a pasta `qrcodes/`: o QR puro e uma **placa pronta para imprimir** (tamanho A6),
com o nome da loja.

### Fazer deploy (publicar mudanças no código)

Mudanças no **cardápio** (Table Editor) **não precisam de deploy**. Para mudanças no **código**:

```bash
git add -A
git commit -m "Descreva a mudança"
git push
```

A Vercel publica sozinha em ~1 minuto. Se precisar mudar o banco (nova migration), rode também
`npm run db:enviar`.

### Quanto tempo leva para aparecer?

Até **60 segundos** (ou na hora, com o webhook da seção 6). Ligar ou desligar uma loja pelo
`/controle` vale na hora.

---

## 8. Resolvendo problemas

| Problema | O que verificar |
|---|---|
| Item não aparece | `visivel` marcado? A loja está ativa (`clientes.ativo`)? Esperou 1 minuto? |
| Erro ao salvar a categoria do item | O nome em `itens.categoria` precisa ser **idêntico** ao da tabela `categorias`, da mesma loja. |
| Algo errado e escondido | Abra o `/controle`: a seção **"Problemas nos dados"** mostra o que está errado, em qual tabela e item. |
| Foto não aparece | Confira o nome em `foto` (ex.: `x-bacon.webp`) e se o arquivo está na pasta da loja no Storage (bucket `cardapios`). |
| Link de login não chega | Veja o spam. O e-mail padrão do Supabase tem limite de poucos envios por hora (espere alguns minutos) e só entrega para o e-mail da sua conta do Supabase. |
| Lojista não consegue entrar | Confira o e-mail exato com `npm run lojista -- <loja>`. Esqueceu a senha: rode `npm run lojista -- <loja> <email>` de novo e mande a senha nova. |
| Link de login abre outro site (ex.: `localhost:3000`) | No Supabase, **Authentication → URL Configuration**: em *Site URL* coloque o endereço do site e, em *Redirect URLs*, o mesmo endereço com `/**` no fim (e `http://localhost:3100/**` para testar no computador). Depois peça um link novo. |
| Todas as lojas dão erro | O banco pode ter pausado. Abra `/api/despertador`: se não mostrar `"acordado":true`, vá ao painel do Supabase e clique em **Restore**. Para ver se o despertador está rodando: Vercel → projeto → **Settings → Cron Jobs**. |
| "Link inválido" | O link expirou ou já foi usado. Peça um novo em `/entrar`: cada link vale 1 hora e funciona uma vez só. |
| Cor não muda | O formato precisa ser `#RRGGBB`. O banco corrige `e4572e` para `#E4572E` sozinho. |

---

## 9. Comandos úteis

| Comando | O que faz |
|---|---|
| `npm run dev` | site no seu computador (http://localhost:3000) |
| `npm run nova-loja` | cria uma loja (pergunta nome, WhatsApp, cor, modo e estilo) + registro no controle |
| `npm run fotos -- <loja> <pasta>` | otimiza e envia fotos, ligando aos itens |
| `npm run qrcode -- <loja>` / `-- --todas` | gera QR code e placa para imprimir |
| `npm run admin -- <email>` | dá acesso ao `/controle` |
| `npm run lojista -- <loja> <email>` | dá ao lojista o painel `/minha-loja` (e gera a senha) |
| `npm run seed:fotos` | envia as fotos das lojas de demonstração |
| `npm run db:iniciar` / `db:parar` | liga/desliga o Supabase local |
| `npm run db:resetar` | recria o banco local do zero (com demonstração) |
| `npm run db:enviar` | aplica migrations novas no Supabase da nuvem |
| `npm run db:tipos` / `db:tipos:nuvem` | regenera os tipos TypeScript a partir do banco |
| `npm test` | testes de lógica (preços, mensagens, contraste de cores) |
| `npm run test:seguranca` | testa as regras de segurança (use com o Supabase **local**) |
| `npm run test:telas` | tira screenshots em várias larguras e nos dois temas |
| `npm run lint` / `npm run typecheck` | verifica o código |

---

## 10. Organização do código

```
supabase/
  migrations/        banco versionado: tabelas, segurança (RLS), painel, Storage
  seed.sql           as 3 lojas de demonstração
  templates/         e-mail do link mágico
scripts/             fotos, QR code, nova loja, administrador, fotos da demonstração
seed/fotos/          fotos e logos fictícios da demonstração (créditos em CREDITOS.md)
src/
  app/               páginas e rotas (loja, controle, login, APIs)
  components/
    ui/              componentes base. É o ÚNICO lugar que importa o antd.
    cardapio/        topo, cupons, categorias, itens, detalhe do item
    pedido/          barra, comanda, finalização
    controle/        painel de clientes e pagamentos, tela de login
    lojista/         painel do lojista (/minha-loja): itens, categorias, dados da loja
  theme/             cores (montarTema), tokens, claro/escuro, integração antd + styled-components
  state/pedido/      estado do pedido (salvo no navegador, por loja)
  data/              conexões com o Supabase, validação (zod) e repositórios
  domain/            regras: cardápio, cálculo do pedido
  lib/               formatação de preço/datas, mensagens do WhatsApp, fotos
  pagamentos/        contrato do provedor de cobrança (Asaas/Mercado Pago, futuro)
  types/database.ts  tipos gerados a partir do banco
tests/               testes de lógica, de segurança e screenshots
```

Algumas escolhas técnicas:

- **Sem antd direto nas páginas:** uma regra de lint bloqueia qualquer import de `antd` fora de
  `src/components/ui`.
- **Página leve no 4G:** a primeira tela usa só componentes leves. O antd (detalhe do item e
  janela do pedido) é baixado em segundo plano depois que a página carrega.
- **Tema sem "piscar":** um script minúsculo aplica o tema salvo (ou o do celular) antes de a
  página aparecer. As cores viram variáveis CSS calculadas de uma única fonte (`src/theme/montarTema.ts`),
  que alimenta tanto o styled-components quanto o antd.
- **Cache:** a página de cada loja é gerada no primeiro acesso e guardada. Ela é refeita no máximo a
  cada 60 s (`revalidate = 60` em `src/app/[slug]/page.tsx`).

---

## 11. Próximos passos (já preparados)

- **Link de acesso por e-mail para os lojistas:** hoje eles entram com senha. Com domínio próprio e
  um serviço de e-mail (Supabase → Authentication → SMTP), o link mágico passa a chegar para eles também.
- **Cobrança automática (Asaas ou Mercado Pago):** veja [`src/pagamentos/README.md`](src/pagamentos/README.md).
  O contrato do provedor, a rota de webhook e as tabelas já existem. A decisão de "loja no ar" fica
  num só lugar, a função `loja_esta_ativa()` do banco.

---

Fotos de demonstração: Unsplash (Licença Unsplash), créditos em `seed/fotos/CREDITOS.md`.
Logos e nomes das lojas de demonstração são fictícios.
