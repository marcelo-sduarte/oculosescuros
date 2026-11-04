# Óculos Escuros · variações Holofote (09–11)

O cliente escolheu o **05 · Holofote** ("foi o que mais gostei") e pediu mais três layouts no mesmo estilo. Seguem três homepages novas, da mesma família visual. Não são trocas de paleta: mudam a composição, a hierarquia, o enquadramento do herói e a forma de mostrar a agenda e de pedir uma data. É um estudo de layout para um futuro site em **Next.js + Payload CMS**. Não há Next, Payload, servidor nem base de dados. As páginas abrem diretamente no navegador.

| Ficheiro | O que é |
|---|---|
| `09-holofote-ribalta/` | Palco panorâmico e simétrico com três focos, o nome da banda ao centro e uma coluna com as próximas datas |
| `10-holofote-bastidores/` | Ecrã assimétrico (coxia e palco); o calendário mensal serve para escolher a data do pedido, que está na página |
| `11-holofote-plano-sequencia/` | Abertura em letterbox com 4 fotografias, rota da temporada, régie com 3 câmaras e créditos finais |
| `assets/holofote-family.css` · `assets/holofote-family.js` | **Ficheiros novos** com os tokens e as ajudas comuns às variações 09–11 |
| `assets/round2.js` · `assets/round2.css` | Os mesmos de antes, **sem alterações**: dados demo, agenda (lista, mês, filtros), pedido em 3 passos, fachada de vídeo, `.ics`, créditos |
| `comparison-holofote.html` | Comparação autónoma: 3 separadores mais o 05 como base, maqueta grande com fotos reais e logo, e miniaturas |
| `index.html` | A galeria abre com as variações 09–11. O 05 aparece logo a seguir como "base aprovada", e as rondas 2 e 1 continuam mais abaixo |

O 05–08 e o 01–04 não foram mexidos. As variações carregam `round2.js`/`round2.css` e acrescentam os ficheiros `holofote-family.*`, sem mudar o código partilhado.

---

## 1. Plano de design (método da skill *frontend-design*)

**Tema e público.** Uma banda ao vivo (formação, género e nacionalidade **desconhecidos**). A página serve dois públicos: o fã que quer saber a próxima data e o programador ou organizador que quer contratar. A página faz uma coisa: pôr a banda num palco credível e levar a uma de duas ações, bilhetes ou pedido de data.

### Tokens da família (iguais nas três)

| Papel | Valor | Origem |
|---|---|---|
| Noite | `#070a1f` | o azul-preto da armação dos óculos |
| Palco | `#0f1538` · `#161d4a` | painéis e células |
| Papel | `#f4f1e8` | o branco-sujo das letras do logo |
| Sol (ação) | `#ffc21a` sobre texto `#160f00` | a conga amarela, usada só em botões e datas |
| Rosa (ao vivo) | `#ff3f8e` | a conga rosa, usada em "ao vivo", meses, sinal "no ar" e destaques |
| Lente | `#4a76ff` | luz fria e tinta das fotos |
| Livre (estado) | `#5be3a0` | só disponibilidade "livre" (09 e 10) |

- **Tipo:** **Big Shoulders Display** 800–900 em maiúsculas (letreiro de palco), **Schibsted Grotesk** no texto e **Martian Mono** em datas, etiquetas e créditos. O 11 junta **Big Shoulders Stencil Display**, a letra estêncil das caixas de digressão (*flight cases*), só nos títulos de rota, nos números de paragem e nas câmaras.
- **Fotografia:** escurecida e tingida de azul onde a luz não chega; a cor real aparece onde há "luz". É o que liga as três variações ao 05.

### As três composições

#### 09 · Ribalta (preferida)

```
     Agenda  Ao vivo    [LOGO]    Música  Contratar              [Pedir data]
 ●───────────────●──────────────────●──────────  (teia de luzes)
  ╲   foco 1   ╱   ╲  foco 2 ╱   ╲  foco 3 ╱      cor real só dentro dos cones
        ● AO VIVO · TEMPORADA 2026/27                  ┌ PRÓXIMAS DATAS ┐
               ÓCULOS                                  │ 14 LISBOA      │
               ESCUROS   (acende letra a letra)        │ 22 PORTO       │
     Concertos em sala, festivais e festas privadas.   │ 05 MADRID      │
          [Ver as datas]  [Pedir uma data]             └ Agenda →       ┘
 (Parar luzes)                                          foto ilustrativa · crédito
                              AGENDA
           [Lista|Mês]  Todos Salas Festivais Rua   8 datas
 NOVEMBRO 2026 ─────────────────────────────────────────────
 14  LISBOA    Cais do Som · Sala     Bilhetes  + Cal   ← a foto entra na linha como um feixe
 22  PORTO     …
 ███ AO VIVO: ecrã 21:9 centrado, luz ambiente desfocada atrás · 3 sessões ███
 MÚSICA: faixas | capa com feixe de luz
 ███ "TEM UMA DATA EM MENTE?" [ 28/11/2026 ] [Pedir 28 nov] · Pré-reservado ███
     [Festivais e palcos] [Salas e clubes] [Eventos privados]  → modal com o tipo já escolhido
 rodapé centrado: logo · contactos a confirmar · Instagram · créditos
```
- **Assinatura:** três focos (`conic-gradient` como máscara) varrem a fotografia a partir da teia de luzes, e só dentro deles se vê a cor. O nome acende como as letras de um palco. O feixe central acompanha o rato na horizontal.
- **Hierarquia:** a banda primeiro (o nome enorme ao centro), as datas logo no herói, a contratação no fim e verificada antes de abrir o formulário.

#### 10 · Bastidores

```
 [LOGO]                         Agenda  Em palco  Ao vivo  Música   [Reservar data]
 ┌──── coxia (texto) ─────┐┃┌──────────── palco (foto da banda vista de trás) ──────────┐
 │ ● AGENDA ABERTA 26/27  │┃│                                                          │
 │ A DATA                 │┃│   a foto abre como a fresta de uma porta de palco         │
 │ É SUA.  (amarelo)      │┃│ ┌─────┐                                                  │
 │ Sábados livres (demo)  │┃│ │bongó│  (inset)                    legenda + créditos   │
 │ [7 nov][21 nov][28 pré]│┃│ └─────┘                                                  │
 │ Próximo 14 nov Lisboa →│┃└──────────────────────────────────────────────────────────┘
 AGENDA   "Os concertos aparecem com foto. Os outros dias estão livres (demo)…"
 ┌ [Mês|Lista] filtros ─────────────────────────┐ ┌ PEDIDO DE DATA (fixo) ───┐
 │ NOVEMBRO 2026                       ← →       │ │ RESERVE O SEU DIA        │
 │ legenda: concerto · livre · pré · sex/sáb     │ │ [SÁB·NOV 07] Livre (demo)│
 │ [ grelha: células com foto nos concertos;     │ │ 1 Evento 2 Local 3 Cont. │
 │   dia livre = botão "pedir" → preenche ⇢ ]    │ │ chips · data · público   │
 │ [ cartão do dia: concerto ou "Continuar →" ]  │ │ [Continuar]              │
 └───────────────────────────────────────────────┘ └──────────────────────────┘
 EM PALCO: texto + colagem assimétrica de 3 fotos (formação: a confirmar)
 AO VIVO: lista de sessões à esquerda · leitor 16:10 à direita
 MÚSICA: capa | faixas
 rodapé dividido: bloco amarelo "Tem uma festa marcada? [Escolher o dia]" | contactos e créditos
```
- **Assinatura:** "A data é sua". O calendário é ao mesmo tempo agenda e seletor de data: os concertos aparecem com a foto na célula e cada dia livre é um botão que preenche o pedido ao lado.
- **Hierarquia:** a contratação passa para o centro da página; os fãs veem as datas no mesmo calendário.

#### 11 · Plano-Sequência

```
 ████ barra preta: [logo]                     Rota Sessão Música Contratar [Pedir data] ████
   plano 2/4 (Ken Burns)                                        foto ilustrativa · crédito
   ● AO VIVO · TEMPORADA 2026/27
   UMA NOITE.
   SEM CORTES.  (wipe, amarelo)
                          “Depois, a banda entra.”  (legenda amarela)
 ████ 1 Luzes ━━ 2 Banda ━━━━── 3 Congas ── 4 Plateia ──  [Pausar]  00:00:09:14  Próximo 14 nov ████
 ROTA DA TEMPORADA (estêncil)              "Mapa esquemático: ordem, não distâncias"
 ┌ Brasil ·····  Atlântico  ······ Ibéria ┐ ┌ cartão da paragem ────────┐
 │  6 Recife   ╭──────────╮   2 Porto    │ │ foto · Paragem 3 de 8      │
 │ 4 Salvador ╯  arcos    ╰─ 5 Coimbra 3 Madrid │ MADRID · Bilhetes · + Cal │
 │  7 Salvador           1 Lisboa · 8 Faro │ │ Pedir uma data perto de… │
 └────────────────────────────────────────┘ └───────────────────────────┘
 [Lista|Mês] filtros → etapas numeradas (o filtro esbate paragens no mapa)
 SESSÃO: "Três câmaras, um concerto." programa 16:9 (● Programa · Câm 1) + 3 câmaras sobrepostas (No ar)
 BANDA SONORA: capa vertical | faixas com tempo de entrada e barra de reprodução
 CENA FINAL: "a sua festa." pedido na página | foto do estádio que abre em íris
 CRÉDITOS (rodapé): função à direita, nome à esquerda; inclui os créditos de cada fotografia
```
- **Assinatura:** a página inteira como um filme de concerto sem cortes: letterbox, legendas, timecode, régie de câmaras e créditos finais (que aqui são os créditos reais das fotografias).
- **Hierarquia:** primeiro a atmosfera, depois a rota (o "onde" e o "quando" como um percurso) e por fim o pedido como "cena final".

### Autocrítica antes de construir (o que mudei)
- **09:** o primeiro esboço repetia a frase do 05 por baixo de focos. Troquei-a pelo **nome da banda** ao centro, porque é o que um site de banda mostra primeiro e porque muda a hierarquia de facto. O foco circular passou a **três cones** que vêm de uma teia de luzes, o que é outro gesto e não apenas outro tamanho.
- **10:** considerei um calendário em cartões soltos ao lado do formulário modal do 05. Juntei os dois: o calendário escolhe a data do formulário que está na página. Assim a variação muda a função, e não só o aspeto.
- **11:** pus a hipótese de numerar as secções como "cenas 1–5". Retirei-a, porque a numeração seria decoração. Os números ficaram só onde a ordem é informação: os planos da sequência (1–4) e as paragens da rota, pela ordem real das datas.
- O mapa do 11 é declaradamente **esquemático**. Não finge geografia: o texto diz que mostra a ordem e não as distâncias.
- Não voltou nenhum dos elementos rejeitados (congas ou trios desenhados, cartões em forma de óculos, colagem de cartaz amarela, painel verde). O verde-claro do 10 só marca o estado "livre".

---

## 2. Diferenças em relação ao 05

| | 05 original | 09 Ribalta | 10 Bastidores | 11 Plano-Sequência |
|---|---|---|---|---|
| Herói | Foto a toda a largura, foco circular que segue o rato, frase à esquerda, logo à direita | Panorâmica centrada, 3 focos em cone, **nome** ao centro, coluna com as próximas datas | **Dividido 5/7**: texto na coxia e foto da banda que abre como uma fresta, com inset | **Letterbox** com 4 planos, legendas, barra de cenas, pausa e timecode |
| Navegação | Logo à esquerda, links à direita | **Logo ao centro**, links dos dois lados | Logo à esquerda, CTA "Reservar data" (âncora) | Dentro da barra preta do letterbox |
| Agenda | Lista com foto que segue o cursor e mês | Quadro centrado **agrupado por mês**; a foto entra *na* linha (com o foco do teclado também) | **Mês por defeito**, células com foto, dias livres que se podem escolher, cartão do dia | **Rota** sobre o Atlântico e lista em etapas numeradas sincronizadas |
| Pedido | Secção dividida e modal | **Verificador de data** e formatos que abrem o modal já preenchido | **Formulário fixo na página**, ligado ao calendário | Formulário na página como "cena final"; a rota preenche a cidade |
| Ao vivo | Leitor e 3 clipes ao lado | Ecrã 21:9 centrado com **luz ambiente** | Lista tipográfica e leitor com canto assimétrico | **Régie**: programa e 3 câmaras sobrepostas, sinal "No ar" |
| Rodapé | Logo e contactos | Centrado | Dividido, com bloco amarelo de ação | **Créditos finais** |

---

## 3. Recomendação

**Construir a homepage a partir do 09 · Ribalta e levar o calendário do 10 para a página `/contratar` (ou para a secção de pedido da homepage).**

- O 09 é a evolução mais direta do que agradou no 05: fotografia de palco imersiva, azul-noite e a ideia da luz que revela a cor. Ganha presença de banda (o nome ao centro, como um cartaz de concerto) e põe as próximas datas logo no herói, sem perder o efeito.
- O calendário com dias livres do 10 é a melhor ferramenta de contratação das três: mostra num só gesto o que está ocupado e o que se pode pedir. Funciona bem como página própria; na homepage chega o verificador do 09.
- O 11 é o mais cinematográfico e o mais memorável, mas pede mais material da banda: 4 fotografias fortes para a sequência, vídeo de várias câmaras e uma agenda internacional que justifique a rota. É a melhor escolha se a banda tiver esse material e uma digressão entre continentes.

---

## 4. Funcionalidades mostradas (tudo demo; nada é enviado)

| | 09 | 10 | 11 |
|---|---|---|---|
| Agenda: lista, mês e 4 filtros (código partilhado) | ● lista por mês | ● mês por defeito | ● em etapas |
| Mês limitado à época demo (nov 2026 → abr 2027) e dias "reservado" | ● | ● | ● |
| "Bilhetes" mostra um aviso; "+ Cal" descarrega um `.ics` marcado DEMO | ● | ● | ● |
| Escolher uma data e o pedido ficar preenchido | verificador → modal | célula do mês ou sábado livre do herói → formulário | paragem da rota → cidade no formulário |
| Pedido em 3 passos: erros por campo, data livre / pré-reservada / ocupada, "A preparar…", resumo com "nada foi enviado", "Fazer outro pedido" | modal | na página | na página |
| Vídeo com fachada (nada carrega sem clique) e troca de sessão | 3 sessões e luz ambiente | 3 sessões | 3 câmaras |
| Faixas demo (estado visual e aviso "sem áudio") | ● | ● | ● e barra de reprodução |
| Controlo de movimento | "Parar luzes" | (sem movimento contínuo) | "Pausar" sequência |

**Movimento.** No 09: as luzes da teia acendem, o fundo tremeluz e as letras do nome acendem uma a uma; os focos varrem em ciclos desfasados (`@property` + `conic-gradient`); o feixe central segue o rato; a foto entra na linha da agenda com `clip-path`. No 10: a foto abre a partir de uma fresta de luz, o título entra da coxia, as células do mês aparecem em cascata, o cartão do pedido pisca ao escolher uma data e o mini-calendário "salta"; há parallax no herói (`animation-timeline: view()`). No 11: as barras do letterbox fecham, o título é revelado com *wipe*, cada plano tem Ken Burns com barra de progresso, o timecode corre, a rota desenha-se ao entrar no ecrã e as paragens aparecem pela ordem; a foto final abre em íris.

**Redução de movimento** (`prefers-reduced-motion`): os focos ficam fixos e acesos, o nome aparece logo; não há fresta nem parallax; a sequência começa **em pausa** (pode avançar-se à mão) e a rota aparece já desenhada. Não há som em lado nenhum.

**Acessibilidade.** Link para saltar para a agenda; `:focus-visible` amarelo; a foto da agenda do 09 aparece também com o foco do teclado (`:focus-within`); os dias livres do 10 são `<button>` com `aria-label` completo ("sábado, 7 de novembro de 2026: livre, pedir este dia") e `aria-pressed`; as paragens do 11 são botões numerados com rótulo; os separadores e as cenas têm `aria-pressed`; há regiões `aria-live` nos resultados; o mapa só recebe foco de teclado quando tem scroll horizontal (no telemóvel). Contrastes: o texto pequeno sobre rosa é sempre azul-noite (5,9:1); os pares principais estão acima de 8:1.

---

## 5. Ligação ao Payload (proposta, **não implementada**)

Mantém o modelo do `README.md` e do `ROUND-2.md` (coleções `concerts`, `availability`, `videos`, `releases`, `formats`, `booking-requests` e `media`, esta com `credito`, `licenca`, `urlFonte` e `ilustrativa`). Acrescenta:

| Bloco | 09 | 10 | 11 | Campos | Dados |
|---|---|---|---|---|---|
| `HeroBeams` | ● | | | foto, título (por defeito o nome), lede, n.º de focos, mostrar próximas datas (n) | `media`, `concerts` |
| `HeroSplit` | | ● | | foto principal, foto inset, linhas do título, mostrar sábados livres (n) | `media`, `availability` |
| `HeroSequence` | | | ● | planos [{foto, legenda}], título, duração por plano | `media` |
| `NextShowsRail` | ● | | | n, link para a agenda | `concerts` (públicos) |
| `AgendaBoard` | ● | | | agrupar por mês, vista inicial, filtros | `concerts` |
| `DateBook` | | ● | | vista inicial = mês, dias livres escolhíveis, formulário embutido | `concerts` e `availability` (data + estado) |
| `TourRoute` | | | ● | modo esquemático, mostrar lista | `concerts` e **`venues`/`cities` com `mapX`/`mapY`** (ou lat/long projetados) |
| `AvailabilityCheck` | ● | | | texto, formatos ligados | `availability`, `formats` |
| `LiveScreen` / `LiveSessions` / `CameraMixer` | ● | ● | ● | vídeos; no 11, um "concerto" com vários ângulos | `videos` (campo `sessao` e `angulo`) |
| `CrewCollage` | | ● | | 3 fotos, texto, ficha (campos a confirmar) | `media`, global `band-profile` |
| `ReleaseFeature` | ● | ● | ● | release, mostrar tempos de entrada (11) | `releases` |
| `BookingForm` | modal | inline | inline | modo, pré-preenchimento (data, tipo, cidade) | cria `booking-requests` (Server Action, validação, Turnstile) |
| `CreditsRoll` | | | ● | secções livres e créditos de fotografia automáticos | global `footer` e `media` (ilustrativa/créditos) |

`availability` passa a ser central (10): `{ data, estado: livre | pre | ocupado, nota interna }`, editada pela banda e nunca com dados privados à vista. Os concertos públicos marcam automaticamente o dia como ocupado.

---

## 6. Validação feita e limites

- `node --check` passou em `holofote-family.js` e nos três `app.js`.
- A verificação de HTML (`html.parser` do Python) passou em 09, 10, 11, `index.html` e `comparison-holofote.html`: não há etiquetas por fechar, IDs duplicados, imagens sem `alt`, botões sem `type`, âncoras, `for` nem `aria-*` em falta, nem caminhos locais inexistentes.
- **Teste de fumo em jsdom** com o jsdom 29 que já existia no servidor (`/var/www/node/daily`); não instalei nada. Os scripts locais foram injetados no HTML e não houve pedidos de rede. Correu sem erros de JS nas três páginas e verificou:
  - **09:** coluna com 3 datas; 8 linhas em 5 meses; filtro de festivais (3); mês de nov 2026 com 2 concertos e limite em abr 2027; verificador nos estados pré-reservado, ocupado ("Lisboa") e livre, com o modal a abrir já com a data; formato que pré-escolhe o tipo; fluxo completo do pedido (erros, data ocupada, passos 2 e 3, email inválido recusado, resumo com "nada foi enviado", reset); troca de sessão com luz ambiente; fachada de vídeo; faixa; "Parar luzes"; 11 créditos.
  - **10:** mês por defeito com 28 dias que se podem escolher e células de concerto com foto; escolher um dia preenche o formulário, o cartão do dia e a dica partilhada "Livre"; os 4 sábados livres do herói (7, 21 e 28 nov, 12 dez) saltam para o mês certo e marcam o dia; os botões continuam a funcionar depois de mudar de mês; vista em lista (8); fluxo completo do pedido, e o cartão do dia limpa-se ao fazer outro pedido; troca de sessão.
  - **11:** 8 paragens e 7 trajetos; Lisboa por defeito; uma paragem sincroniza o cartão e a etapa; o filtro "Rua" esbate 6 paragens; mês; mudar de plano atualiza a legenda e o crédito; pausa; "Pedir uma data perto de Madrid" preenche a cidade; fluxo completo do pedido; troca de câmara; 10 créditos de fotografia.
  - Com `prefers-reduced-motion` simulado, as três páginas carregam e o 11 começa em pausa, com a rota já desenhada.
  - Comparação: separadores, setas e miniaturas funcionam; os 4 clones mantêm as classes (e por isso o `display`) da sua maqueta, sem IDs duplicados.
  - **Regressão:** 05, 06, 07 e 08 continuam a carregar sem erros.
- **Um erro encontrado pelos testes e corrigido:** no 11, os seletores `[data-sub]` e `[data-credit]` apanhavam os atributos das `<figure>` e apagavam a primeira foto. Os atributos passaram a `data-caption` e `data-by`.
- `comparison-holofote.html`: não tem `vh`, `height:100%` em `html`/`body` nem recursos externos; usa caminhos locais absolutos; o fundo e o invólucro são transparentes. As imagens estão posicionadas com seletores de filho (`.hero > img`), nunca `.hero img`; `.th-scale` tem `display:block`; os clones não são forçados a `display:block`. A maqueta tem 720 px de altura a 728 px de largura, e a altura total estimada é de cerca de 1150 px.
- **Não vi nada renderizado:** não usei browser, capturas nem servidor, e o jsdom não faz layout. É provável que seja preciso afinar, ao abrir num navegador, o ângulo e a largura dos focos do 09, o tamanho do nome entre 1000 e 1200 px, a altura do cartão fixo do pedido do 10 em ecrãs baixos e a posição das etiquetas do mapa do 11.
- Suporte dos navegadores: os focos animados do 09 precisam de `@property` (Chrome, Edge, Safari 16.4+, Firefox 128+); sem ele ficam parados, mas acesos. O parallax do 10 (`animation-timeline`) só funciona em Chromium recente.
- `band-festival-evening` (o vídeo do 09 e a colagem do 10) tem um letreiro manuscrito no cenário. Como todas as fotos, tem de ser substituída por uma fotografia da banda antes de publicar.
- Formação, género, cidade e nacionalidade continuam desconhecidos: aparecem como "a confirmar pela banda". O único link real é o Instagram `@axeoculosescuros`.

---

## 7. Fotografias e referências

**Fotografias.** São as mesmas 14 fotos ilustrativas do Wikimedia Commons da ronda 2, em `assets/photos/` (WebP 1000/2000 e JPG 960). Autor, licença e link de cada uma estão em `assets/photos/credits.json` e na tabela da secção 4 do `ROUND-2.md`. Não procurei fotos novas. Cada página mostra:
- uma etiqueta "Foto ilustrativa · não é a banda · autor, licença" junto às fotos principais (no 11, o crédito muda com cada plano);
- a lista completa dos créditos usados nessa página: no rodapé do 09 e do 10 (`OE2.credits`) e como créditos finais no 11.

| Página | Fotos usadas |
|---|---|
| 09 | stage-lights (herói), band-festival-evening, guitarist-blue, bongo-hands (sessões), conga-hand (capa), hands-daylight (contratar), e na agenda band-stage-violet, stadium-sunset, samba-rua, hands-backlit, phone-lights |
| 10 | band-stage-violet (herói), bongo-hands (inset), guitarist-blue, band-festival-evening, conga-hand (em palco), hands-backlit, samba-rua, phone-lights (sessões), conga-sand (capa), e no calendário stage-lights, hands-daylight, stadium-sunset |
| 11 | stage-lights, guitarist-blue, bongo-hands, phone-lights (sequência), band-stage-violet, hands-backlit (câmaras), dusk-leap (capa), stadium-sunset (cena final), e na rota hands-daylight, samba-rua |

Nas licenças CC BY-SA, se um dia se publicar uma versão editada de uma imagem, essa versão tem de manter a mesma licença. Os tingimentos são filtros CSS e os ficheiros não foram alterados.

**Referências.** Não fiz pesquisa nova nesta ronda. As referências do 05 continuam a valer, tal como foram registadas no `ROUND-2.md` a partir do **HTML público** (sem capturas de ecrã nem observação visual):
- **tameimpala.com**: navegação de quatro palavras, bloco "Out Now / Listen", digressão alimentada pelo widget Seated, um único acento quente (`--navBgOrange: #f19d4f`) sobre neutros.
- **arcticmonkeys.com**: navegação curta (Newsletter / Live / Videos / Store), paleta quase só de neutros, secção de vídeos curada e um `marquee`.

O que vem destas referências é o menu curto, o fundo escuro com um acento quente e os vídeos curados. São minhas, e não vêm de nenhuma das duas, estas ideias: os três focos e o nome que acende (09), o calendário que serve de seletor de data e a fresta de luz (10), e o letterbox com legendas, a rota esquemática, a régie de câmaras e os créditos finais (11).

---

## 8. Decisão e implementação (29 out 2026)

O cliente escolheu o **09 · Ribalta** ("YES I REALLY LIKED RIBALTA lets use it"). O 10 e o 11 ficam como histórico; o pedido de data continua a ser a janela modal do 09 (não se adotou o calendário-seletor do 10).

A primeira versão local do site real está na raiz do projeto (`../`), em **Next.js 16 + Payload CMS 3** com SQLite. Segue este protótipo: os focos de palco, o nome que acende, a coluna de próximas datas, a agenda por mês com vista mensal e filtros, o verificador de data, a fachada de vídeo, a música, o pedido em três passos e o rodapé com o Instagram. O conteúdo passou a ser editável em `/admin`, e o seed carrega os mesmos dados de demonstração, marcados como demo. Setup, modelo de conteúdo e limites estão no `README.md` da raiz.

Os ficheiros deste estudo (`01`–`11`, `assets/`, comparações e notas) não foram alterados por essa implementação. As únicas mudanças são a etiqueta "escolhida" e o aviso de decisão na galeria (`index.html`), mais esta secção.
