# Óculos Escuros · estudo de design, ronda 2 (conceitos 05–08)

Quatro protótipos de homepage em HTML, CSS e JS locais, para escolher uma direção antes de construir o site em **Next.js + Payload CMS**. Ainda não há Next, Payload, base de dados, API nem alojamento. Abrem diretamente no navegador, sem servidor.

| Ficheiro | O que é |
|---|---|
| `index.html` | Galeria: ronda 2 primeiro, ronda 1 guardada em baixo |
| `comparison-round-2.html` | Comparação autónoma: 4 separadores, maqueta grande com fotos reais e logo, e miniaturas |
| `05-holofote/` · `06-lambe-lambe/` · `07-lente-azul/` · `08-temporada/` | Cada pasta tem `index.html`, `style.css` e `app.js` |
| `assets/round2.js` · `assets/round2.css` | Código partilhado: dados demo, agenda (lista, mês, filtros), pedido de data em 3 passos, fachada de vídeo, `.ics`, créditos |
| `assets/photos/` | 14 fotografias ilustrativas (WebP 1000/2000 e JPG 960) e `credits.json` |
| `README.md` | Documentação da ronda 1 e a proposta de arquitetura Payload |

---

## 1. O brief desta ronda

A primeira ronda foi rejeitada: navegação em forma de trio e congas, manifesto em laranja, cartões em forma de óculos e um painel de contratação verde. O pedido agora é:

- parecer uma **banda profissional**, com **fotografias de banda** (podem ser de exemplo);
- ser **cool e apelativo**, usar as cores do logo, ter **animações** e funcionalidades interessantes;
- mostrar **agenda/calendário** e **contratação** como maqueta (não precisam de funcionar a sério).

Como apliquei isto em todas as direções:
- A fotografia vem primeiro e o logo é a assinatura da marca, intacto e a tamanho moderado. Nunca é a página inteira.
- As cores do logo aparecem com critério: o amarelo e o rosa das congas, o azul da lente, o verde das folhas, o laranja do hibisco e o branco-sujo das letras. Cada conceito escolhe dois ou três destes tons e dá-lhes uma função.
- Não há adereços de desenho animado, gradientes vazios, painéis de dashboard nem contadores falsos.
- Cada conceito tem uma composição diferente (não são variações de cor): herói cinematográfico, colagem de cartaz, ecrã dividido e vídeo com rolo de fotos.

### O que se sabe e o que não se sabe

| Dado | Estado |
|---|---|
| Nome "Óculos Escuros" e logo | Confirmado (ficheiro fornecido) |
| Instagram `@axeoculosescuros` | Confirmado, usado como link real |
| Membros, formação, cidade, nacionalidade, género, datas, discografia | **Desconhecidos.** Nada disto aparece como facto. A ficha do conceito 07 diz "a confirmar pela banda" |
| Variante do português | Por confirmar. Os textos estão em pt-PT por defeito |

Uma correção: o `README.md` da ronda 1 dizia que o pedido falava em "banda portuguesa". O pedido não diz isso, e o README já foi corrigido. Nesta ronda não voltei a tentar ler o Instagram, porque bloqueou o agente anterior.

---

## 2. Referências: método

Descarreguei com `curl` o HTML público de cada homepage e analisei-o com um script Python: título, links de navegação, títulos, texto, famílias tipográficas, valores hex mais frequentes e marcadores técnicos (Bandsintown, Seated, Shopify, `autoplay`…). **Não vi capturas de ecrã renderizadas.** As observações descrevem o que está no código e no texto, não o aspeto visual exato. Não copiei logos, textos, imagens, fontes proprietárias nem fotografias promocionais destas bandas.

Também descarreguei o foofighters.com, mas a página é montada por JavaScript e o HTML não trazia conteúdo, por isso não o uso.

---

## 3. As quatro direções

### 05 · Holofote (recomendado)

**Ideia:** um concerto à noite visto do meio do público. A foto do herói está escurecida e tingida de azul (o azul da armação dos óculos). Um **foco de luz** entra pela esquerda, atravessa o palco e depois segue o rato. Onde o foco passa, a foto ganha a cor verdadeira. Os óculos escuros fazem sentido precisamente quando a luz é demasiada.

- **Cor:** noite `#070a1f`, palco `#0f1538`, papel `#f4f1e8` (letras do logo), conga amarela `#ffc21a` (só nos botões de ação), conga rosa `#ff3f8e` (só em "ao vivo" e destaques), lente `#4a76ff`.
- **Tipo:** **Big Shoulders Display** 800–900 em maiúsculas, condensada como um letreiro de palco; **Schibsted Grotesk** no texto; **Martian Mono** em datas, etiquetas e créditos.
- **Layout:**
  ```
  [logo]                    Agenda  Ao vivo  Música  Contratar  [Pedir data]
  ██████████████ FOTO A TODA A LARGURA (azul-escuro, foco revela a cor) ██████
  █ ● AO VIVO · TEMPORADA 2026/27                                          █
  █ A FESTA                                                                █
  █ VÊ-SE MELHOR                                                           █
  █ DE ÓCULOS ESCUROS.  (contorno → enche de amarelo/rosa)                 █
  █ [Próximo concerto 14 nov · Lisboa →]                       [LOGO]      █
  ── 14 NOV LISBOA ✦ 22 NOV PORTO ✦ … (letreiro com botão Pausar) ─────────
  AGENDA        [Lista|Mês]  Todos Salas Festivais Rua            8 datas
  14 nov  LISBOA     Cais do Som · Sala     Bilhetes  + Cal   ← foto segue o cursor
  …
  ███ CAPÍTULO: foto da banda a toda a largura, parallax, "Feito para o palco." ███
  AO VIVO  [ vídeo 16:9 grande ]  [ 3 sessões que trocam o vídeo ]
  MÚSICA   [ capa ]  EP demo · faixas com equalizador animado
  CONTRATAR [ foto revelada da esquerda ] "Leve a banda para a sua festa." [Pedir uma data]
  rodapé: logo · contactos a confirmar · Instagram · créditos das fotos
  ```
- **Assinatura:** o foco de luz no herói, mais a foto que acompanha o cursor na lista de datas.
- **Movimento:** as linhas do título sobem com escalonamento; a última preenche o contorno com o gradiente amarelo→rosa; o logo entra a rodar ligeiramente; o herói tem um Ken Burns lento; há parallax nativo (`animation-timeline: view()`) no capítulo fotográfico; a foto da secção Contratar é revelada por `clip-path`; o modal entra com mola. Com redução de movimento, o foco fica fixo e o letreiro passa a texto estático.
- **Referências:**
  - **https://www.tameimpala.com/**. *Observado:* a navegação tem quatro palavras (Shop, Tour, Sign Up, Music), há um bloco "Out Now / Listen" e um "Deadbeat Tour" alimentado pelo widget **Seated** (15 ocorrências), vídeo com `autoplay` e, nas variáveis CSS, `--helveticaBlack: "HelveticaHeavy"`, `--siteFont: "TimesLTS"` e um único acento `--navBgOrange: #f19d4f`.
  - **https://www.arcticmonkeys.com/**. *Observado:* loja Shopify com navegação Newsletter / Live / Videos / Store, fontes `'Helvetica Neue LT Std'` e `'SuffolkPunch'`, uma paleta quase só de neutros (`#000000`, `#333333`, `#919175`), uma secção "Videos" com três clipes e "More videos", e um `marquee`.
  - *Interpretação:* fico com o menu curto, um grotesco pesado, a paleta escura de onde sai **um** acento quente, uma faixa em movimento e vídeos curados. Troquei o preto por azul-noite, o acento laranja pelo amarelo da conga e acrescentei o foco de luz, que não vem de nenhum destes sites.

### 06 · Lambe-Lambe

**Ideia:** os cartazes colados nas paredes da cidade (lambe-lambe). O papel é amarelo e a tinta azul. As fotos estão em **duotone** rosa/azul com trama de meio-tom e **ganham a cor real** quando se passa o rato. O nome da banda **estica** até encher a largura do ecrã. É a direção mais "cool" e com mais cor, sem cair no desenho animado: é design gráfico, não ilustração.

- **Cor:** papel `#ffd23f` (conga amarela), tinta `#14206e` (armação), rosa `#ff2e7e` (e `#c80f57` para texto pequeno, por contraste), hibisco `#ff7a2e`, folha `#0b5a30`/`#083d21`, branco `#fff8e7`.
- **Tipo:** **Anybody**, variável com largura de 50 a 150 e peso de 300 a 900. A mesma família vai de muito condensada a muito expandida, e isso é o próprio movimento. **Hanken Grotesk** no texto e **Azeret Mono** nas etiquetas.
- **Layout:**
  ```
  ▓ Óculos Escuros        Agenda Vídeos Música Contratar   (@axeoculosescuros) ▓
  ÓCULOS ←── estica até à largura total
      ┌─foto rosa─┐  [LOGO autocolante]  ┌foto laranja┐
  ┌foto amarela┐  └───────────┘           └────────────┘
                                         ESCUROS ──→
  "Congas, cor e rua cheia…"   [Próxima colagem 14.11 Lisboa]  [Contratar a banda]
  ╲ faixa rosa: AO VIVO ✺ NA RUA ✺ FESTIVAIS ╲   ╱ faixa azul: TEMPORADA 26/27 ╱
  AGENDA (estica ao entrar)   [Cartazes|Mês]  Tudo Rua Festivais Salas
  ┌cartaz┐ ┌cartaz┐ ┌cartaz ESGOTADO┐ ┌cartaz┐ …   ← colam-se ao entrar no ecrã
  VÍDEOS  [vídeo duotone]  01 Na rua · 02 Concerto completo · 03 Ensaio
  MÚSICA  SOL NA LENTE ─────── (cada faixa expande de 55% para 150% no hover)
  ███ CONTRATE A FESTA. ███  [sábados: 07 livre · 14 ocupado · 28 pré-reserva …]
  [Palco] [Rua] [Privado] ← cada formato abre o pedido já preenchido
  ```
- **Assinatura:** a tipografia que estica, ligada à largura do ecrã e ao scroll, e os cartazes que se "colam" à parede.
- **Movimento:** as fotos da colagem caem com overshoot e rotação ("slap"); o logo-autocolante entra a girar; as duas faixas correm em sentidos opostos (com botão para parar); os títulos de secção alargam conforme entram no ecrã; nas faixas de música a largura muda no hover. Com redução de movimento, nada roda nem corre.
- **Funcionalidade extra:** a fila de **8 sábados** mostra a disponibilidade demo. Os dias livres e pré-reservados abrem o pedido com a data já preenchida, e os formatos preenchem o tipo de evento.
- **Referências:**
  - **https://gorillaz.com/**. *Observado:* uma faixa de texto "GORILLAZ • THE MOUNTAIN • OUT NOW", cada álbum da discografia com o par "Listen / SHOP", um h1 "KONG STUDIOS IS BACK" com "Enter", agenda via Bandsintown e Roboto do Google Fonts.
  - **https://www.tankandthebangas.com/**. *Observado:* navegação Music / Videos / Shop / Shows / Contact / Subscribe, a fonte variável **Roboto Flex** (11 declarações) ao lado de ITC Avant Garde, um vermelho-escuro `#a10010` como cor mais usada depois do branco, "New Album Out Now: THE LAST BALLOON / Listen Now", e marcadores Bandsintown, Swiper e GSAP.
  - *Interpretação:* do Gorillaz vem a faixa com separadores e a ideia de um mundo gráfico próprio; dos Tank and the Bangas, a fonte variável usada como material expressivo. As fotos em duotone, o papel amarelo e a parede de cartazes são minhas.

### 07 · Lente Azul

**Ideia:** ver a festa através de óculos azuis. É um **ecrã dividido**: à esquerda, uma coluna azul-escura fixa com o logo, a navegação (que mostra a secção atual), a próxima data e o botão de pedido; à direita, o conteúdo corre. Cada foto chega com a lente azul posta e **tira os óculos** quando passa pelo meio do ecrã: o filtro sobe como quem levanta os óculos para a testa. Um interruptor tira a lente a todas as fotos de uma vez. É a direção mais sóbria e "de agência".

- **Cor:** céu `#eef2fb` (fundo frio, não creme), armação `#071a5e` (texto e coluna), lente `#1238c9`, hibisco `#ff4f1f` (o único acento quente: botão principal e marcador da navegação), branco.
- **Tipo:** **Cabinet Grotesk** 800 com tracking negativo (Fontshare), **Satoshi** no texto (Fontshare), **Geist Mono** nas etiquetas.
- **Layout:**
  ```
  ┌──────────────┬───────────────────────────────────────────────┐
  │ [LOGO]       │ [ FOTO grande, lente azul → sobe e revela cor ] │
  │ — Início     │ Tire os óculos.                                 │
  │ ━━ Agenda    │ Veja a festa.                                   │
  │ — Ao vivo    │ lede · ficha (Formação/Base: a confirmar)        │
  │ — Música     │ AGENDA  [Mês|Lista]  filtros                    │
  │ — Contratar  │ [ calendário mensal ] + legenda + cartão do dia │
  │              │ [foto vertical] [foto quadrada]                 │
  │ 14 nov       │ AO VIVO  [Concerto|Ensaio|Na rua] vídeo 16:9    │
  │ Lisboa       │ MÚSICA   [capa] faixas                          │
  │ [Pedir data] │ CONTRATAR  formulário de 3 passos NA PÁGINA     │
  │ (◐ lente)    │ contactos diretos · créditos das fotos          │
  └──────────────┴───────────────────────────────────────────────┘
  ```
- **Assinatura:** a lente que sobe em cada foto (`clip-path` sobre uma camada `mix-blend-mode: color`) e o interruptor "Tirar os óculos a todas as fotos".
- **Movimento:** "Tire os óculos." aparece primeiro, a lente do herói sobe e só depois aparece "Veja a festa."; o marcador da navegação cresce na secção atual; no calendário, o número do dia salta e o cartão do concerto escolhido volta a pôr e a tirar a lente.
- **Referências:**
  - **https://www.parcelsmusic.com/**. *Observado:* Webflow, navegação Live / Store / Lyrics / Videos / Pop Shop / Releases / Contact, vídeo de fundo com `autoplay`, o CSS usa `big-caslon-fb` e azuis `#0050bd` e `#0000f5`, e o rodapé credita o fotógrafo: **"All Photos by Jean Raclet"**, com link para ele.
  - **https://www.vulfpeck.com/**. *Observado:* homepage quase só de texto, com linhas tracejadas ("--- vulfpeck ---"), secções LIVE / past shows, PLUGINS, FONTS (Vulf Mono e Vulf Sans, as fontes da própria banda) e MERCH, e o email de **booking** e de licenciamento escritos diretamente na homepage.
  - *Interpretação:* um azul forte como identidade (o `#0000f5` dos Parcels, que coincide com a lente do logo), o crédito de fotografia visível como parte do design e o contacto de booking sem rodeios, aqui como formulário na própria página e contactos diretos. O ecrã dividido e a lente são meus.

### 08 · Temporada

**Ideia:** a temporada de concertos como um festival que nunca acaba. O herói junta um **vídeo ao vivo** grande (com fachada) às **próximas três datas**, cada uma com um botão "Eu vou". Por baixo, um **rolo de fotos** anda para o lado enquanto se desce a página: a foto mais ao centro fica nítida e com cor, as outras ficam esbatidas. Uma **barra fixa** mantém à mão "Próximo: 14 nov · Bilhetes · Contratar". A tipografia mistura caixa alta grotesca com itálico de Bodoni, num tom de cartaz de festival.

- **Cor:** ameixa `#22103a`, ameixa clara `#33195a`, rosa `#ff4f8b` (com texto ameixa por cima, por contraste), âmbar `#ffb21a` (ações), pêssego `#ffe2cf` (texto), lente `#6a8fff`.
- **Tipo:** **Familjen Grotesk** 700 em maiúsculas com **Bodoni Moda** itálico ("AO VIVO *esta temporada*"), e **Red Hat Mono** nas datas.
- **Layout:**
  ```
  [logo]   Capa Agenda Vídeos Música Contratar                     (Contratar)
  ● TEMPORADA 2026/27            ┌──────────────────────────────┐
  AO VIVO                        │ [Sessão ao vivo]   gravado…  │
  esta temporada (itálico rosa)  │   FOTO pôr do sol (Ken Burns) │
  14.11 Lisboa  Cais do Som [Eu vou] │ (▶) Ver a sessão 22 min  │
  22.11 Porto   …           [Eu vou] └──────────────────────────────┘
  05.12 Madrid  …           [Eu vou]
  ⟵ [foto][foto][FOTO AO CENTRO][foto][foto] ⟶  (anda com o scroll)
  AGENDA da temporada  [Calendário|Lista] filtros
  [ calendário em cartão ]   [ foto grande do concerto + detalhe ]
  VÍDEOS ao vivo  [grande] [média] [média]
  [ capa | EP demo · forma de onda que avança · faixas ]
  ███ foto a toda a largura: VAMOS FAZER a festa?  1 Pedido 2 Proposta 3 Confirmação ███
                       ( ● Próximo: 14 nov · Lisboa [Bilhetes][Contratar] ✕ )
  ```
- **Assinatura:** o rolo de fotos guiado pelo scroll e a barra fixa do próximo concerto.
- **Movimento:** "AO VIVO" é revelado por uma cortina e "esta temporada" desliza em itálico; o vídeo do herói sobe ao entrar; o botão de play tem um anel a pulsar; "Eu vou" dá um pequeno salto; a foto do concerto escolhido no calendário entra com zoom; a forma de onda vai acendendo enquanto uma faixa demo está em "play"; o fundo da secção Contratar tem parallax. Em ecrãs táteis ou com redução de movimento, o rolo passa a deslizar com o dedo (`scroll-snap`).
- **Referências:**
  - **https://www.ivetesangalo.com/**. *Observado:* navegação em português (Capa, Agenda, Vídeos, Discografia, Biografia, Novidades, Contato, Central de Fãs) e uma agenda em linhas curtas do tipo "31/10 | A La Sangalo - São Paulo / SP", com um link **"eu vou"**. As fontes declaradas são `'OctinCollegeSb'` e `'Butler'` (uma serifada); os hex mais usados incluem `#f6b98e` (pêssego), `#3e2d5e` e `#5b4353` (ameixas); há muitos vídeos (26 ocorrências de `autoplay`).
  - **https://www.snarkypuppy.com/**. *Observado:* o herói "Just Announced / European Major Cities Tour 2027 / Get Tickets", seguido de "WATCH" e dos botões "Watch Now / Stream the Album / Vinyl & Merch". Google Fonts **Oswald + Lato + Cormorant Garamond** (grotesca condensada com serifada) e a paleta `#041f29`, `#174d60`, `#cb9829`, `#ffedcc`.
  - *Interpretação:* da Ivete vêm o "Capa", a agenda em linhas curtas com "Eu vou" e a dupla ameixa/pêssego com serifada; dos Snarky Puppy, o anúncio de digressão com vídeo logo a seguir e a mistura de grotesca com serifada. O rolo de fotos e a barra fixa são meus.

### Autocrítica antes de construir (o que mudei)

- **Holofote:** o primeiro plano era fundo preto puro com um único acento, que é o visual por defeito de muitas páginas geradas por IA. Passou a azul-noite, tirado da armação dos óculos, com as fotos tingidas desse azul. Assim o acento deixou de ser uma cor solta e passou a ser **a cor real da foto** revelada pelo foco.
- **Lambe-Lambe:** considerei fita-cola e papel rasgado e não os usei, porque eram adereços, e o tipo de coisa que fez rejeitar a ronda 1. Ficaram retângulos limpos com rotação, duotone e meio-tom.
- **Lente Azul:** para o fundo escolhi um "céu" azulado em vez de creme, para fugir ao creme com serifada que é por defeito e para ligar ao azul da lente.
- **Temporada:** considerei um contador de pessoas no "Eu vou" e não o fiz, porque seria um número falso. O "Eu vou" guarda só a escolha no navegador.
- A tagline "A festa vê-se melhor de óculos escuros" ficou **só** no 05, para os conceitos não repetirem frases.
- No 06 e no 08 o texto pequeno sobre rosa tinha contraste baixo (3,1–3,3:1). Passou a rosa-escuro `#c80f57` (5,4:1 com branco) e a texto ameixa sobre rosa (5,6:1).

---

## 4. Fotografia (ilustrativa: **não é a banda**)

Todas as fotos são do **Wikimedia Commons**, com licenças que permitem reutilização com atribuição. Estão guardadas localmente em `assets/photos/` (WebP 1000/2000 e JPG 960, sem EXIF) e os dados completos estão em `credits.json`. Cada página mostra:
- uma etiqueta "Foto ilustrativa" junto às fotos principais;
- a lista completa de autor + licença + link no rodapé (`OE2.credits`).

As cores do 06 (duotone) e do 07 (lente) são **filtros CSS** em tempo real. Os ficheiros de imagem não foram alterados, para além de terem sido redimensionados. Nas licenças **CC BY-SA**, se um dia se publicar uma versão editada do ficheiro, essa versão tem de manter a mesma licença.

| Ficheiro | Autor | Licença | Fonte |
|---|---|---|---|
| stage-lights | PinkBeachPlanet | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Beach-Please-2022-crowd-stage-lights-night-performance.jpg |
| phone-lights | PinkBeachPlanet | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Beach-Please-2023-artist-stage-crowd-phone-lights-night.jpg |
| hands-backlit | Grey World | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Hands_up_for_the_band.jpg |
| hands-daylight | EGilham | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kirstenbosch_Concert_Fans.jpg |
| samba-rua | Chico Lisboa | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Samba_na_rua.jpg |
| conga-hand | Daniele Febei | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Congas_(4594963734).jpg |
| hand-drumming | Hernán Piñera | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Hand_drumming_10909978993_688c385232.jpg |
| conga-sand | EmmanuelOEmmanuel | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Playing_the_Conga_Drum.jpg |
| stadium-sunset | Núria | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Posta_de_sol_al_Concert_per_la_Llibertat.jpg |
| dusk-leap | MohammedSuman22 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Leaping_into_Dusk.jpg |
| band-stage-violet | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Band_performs_on_stage_during_music_festival.jpg |
| band-festival-evening | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Musicians_perform_live_on_stage_at_an_outdoor_festival_in_the_evening.jpg |
| guitarist-blue | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Guitarist_performs_on_stage_during_a_nighttime_concert.jpg |
| bongo-hands | Julio César Velásquez Mejía | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:M%C3%BAsico_en_Concierto_con_Percusi%C3%B3n_Bong%C3%B3.jpg |

As primeiras dez já tinham sido descarregadas na tentativa anterior desta ronda (o trabalho foi reaproveitado). As quatro últimas acrescentei agora, para haver bandas a tocar em palco. Evitei fotos promocionais de bandas conhecidas e fotos com o nome de outro artista bem visível no cenário.

**Para o site real:** é preciso uma sessão fotográfica da banda, idealmente com 1 foto horizontal de palco à noite (herói do 05), 3–4 fotos verticais e de pormenor (colagem do 06, par do 07, rolo do 08) e 1 retrato de grupo.

---

## 5. Funcionalidades mostradas

Tudo isto é demo. Nada é enviado, os dados ficam no navegador e os formulários dizem-no.

| | 05 Holofote | 06 Lambe-Lambe | 07 Lente Azul | 08 Temporada |
|---|---|---|---|---|
| Agenda | Lista (por defeito) e mês, 4 filtros, foto que segue o cursor | Parede de cartazes e mês impresso, carimbo "Esgotado" | Mês (por defeito) e lista, legenda, cartão do dia | Calendário com painel de foto grande e lista com miniaturas |
| Navegação no mês | nov 2026 → abr 2027 (limitada à época demo); dias "reservado" com tracejado | igual | igual | igual |
| Bilhetes / calendário | "Bilhetes" mostra um aviso; **"+ Cal" descarrega um `.ics` real** marcado como DEMO | igual | igual | igual |
| Contratação | Modal em 3 passos com foto lateral | Modal estilo cartaz, **sábados livres** e formatos que preenchem o pedido | **Formulário na própria página** | Modal, 3 passos explicados na secção e barra fixa "Contratar" |
| Estados do pedido | Erros por campo; disponibilidade da data **livre / pré-reservada / ocupada** ao escolher; "A preparar…" com spinner; resumo final "Pedido enviado" com a nota "nada foi enviado"; "Fazer outro pedido" | igual | igual | igual |
| Vídeo | Fachada grande e 3 sessões que trocam o vídeo | Fachada duotone e playlist em separadores | 3 separadores (Concerto/Ensaio/Na rua) | Vídeo no herói e grelha de 3 |
| Música | EP demo e equalizador animado na faixa ativa | Alinhamento que estica | Lista numerada e capa com lente | Cartão de leitor com forma de onda que avança |
| Extra | Letreiro com pausa | Faixas cruzadas com pausa | Interruptor global da lente e navegação que mostra a secção atual | "Eu vou" guardado no navegador e barra fixa que se pode fechar |

**Acessibilidade e qualidade base (todos):** link para saltar para o conteúdo, `:focus-visible` com a cor de cada marca, labels em todos os campos, erros ligados por `aria-describedby`, `aria-live` na agenda, `role="status"` no sucesso, `<dialog>` nativo (Esc fecha e o foco volta ao botão que o abriu), separadores navegáveis com as setas e `prefers-reduced-motion` respeitado (foco fixo, faixas paradas, sem rotações). Não há som automático. Os vídeos não carregam nada sem clique (é só a imagem). Tudo é responsivo até ao telemóvel (o ecrã dividido do 07 passa a coluna única). Contrastes verificados com a fórmula WCAG: o texto normal tem ≥ 4,5:1; as exceções são só texto grande (≥ 3:1).

---

## 6. Ligação ao Payload (proposta, **não implementada**)

O modelo de dados é o proposto no `README.md`: coleções `concerts`, `releases`, `videos`, `formats`, `availability`, `booking-requests`, `media`, `pages`, `users` e globais `site-settings`, `homepage`, `navigation`, `footer`. Para esta ronda, a `media` deve ter os campos **`credito`, `licenca`, `urlFonte` e `ilustrativa` (bool)**: os rodapés de créditos destas páginas são exatamente essa lista. O `round2.js` usa nomes de dados próximos dos campos propostos (`date`, `time`, `city`, `venue`, `type`, `status`).

| Bloco de página | 05 | 06 | 07 | 08 | Fonte dos dados |
|---|---|---|---|---|---|
| `HeroSpotlight` {foto, linhas do título, mostrar próximo concerto} | ● | | | | `media` e `concerts` (o próximo concerto público) |
| `HeroCollage` {3 fotos, linhas, autocolante} | | ● | | | `media` |
| `SplitShell` (coluna fixa: navegação, próximo concerto, CTA) | | | ● | | global `navigation` e `concerts` |
| `HeroVideo` {vídeo, poster} + `UpcomingList` {n} | | | | ● | `videos` e `concerts` |
| `Ticker` / `Ribbons` {itens ou automático} | ● | ● | | | `concerts` ou texto |
| `Agenda` {vista: lista, mês ou cartazes; filtros; limite} | ● | ● | ● | ● | `concerts` (só públicos) e `availability` (data + estado) |
| `PhotoChapter` / `PhotoPair` / `PhotoReel` {fotos} | ● | | ● | ● | `media` (com crédito) |
| `LiveSessions` / `VideoPlaylist` {vídeos} | ● | ● | ● | ● | `videos` (ID do YouTube, fachada `youtube-nocookie`) |
| `ReleaseFeature` {release} | ● | ● | ● | ● | `releases` |
| `WeekendAvailability` {n sábados} | | ● | | | `availability` |
| `Formats` {formatos} | ● | ● | | | `formats` |
| `BookingForm` {modo: modal ou na página} | ● | ● | ● | ● | cria `booking-requests` (Server Action + validação + Turnstile) |
| `HireSteps` {passos} | | | | ● | texto |
| `NextConcertDock` (global) | | | | ● | `concerts` |

Os textos estão todos em português. No Payload, ficam `localized` para `pt`/`en` (e `pt-BR`, se se confirmar).

---

## 7. Recomendação

**Construir a homepage a partir do 05 · Holofote** e usar o **formulário na página do 07** numa página `/contratar`.

Porquê:
- É o que mais se parece com o site de uma banda profissional (fotografia de palco a toda a largura, menu curto, agenda clara) e continua a ter uma ideia própria: o **foco de luz** que revela a cor. Liga ao nome sem ser literal: com a luz do palco nos olhos, apetece pôr óculos escuros.
- Usa as cores do logo com disciplina: amarelo para agir, rosa para "ao vivo", azul para o ambiente. O logo aparece inteiro como assinatura e não como cenário.
- A agenda em lista com a foto que segue o cursor e o modal de pedido em 3 passos são o que um programador e um fã precisam mais vezes.

**Alternativa:** o **06 · Lambe-Lambe**, se a banda quiser algo mais de rua e mais cor. É o mais memorável, mas exige direção gráfica consistente nas redes (duotone, cartazes) para não parecer só um efeito. O **08** é a melhor opção se a banda tiver bons vídeos ao vivo. Partes que vale a pena reaproveitar em qualquer opção: a barra fixa do próximo concerto (08), o interruptor de lente (07) e a fila de sábados livres (06).

---

## 8. Validação feita e limites

- `node --check` passou em `round2.js` e nos 4 `app.js`.
- Um script Python (`html.parser`) verificou os 4 `index.html`, `index.html` e `comparison-round-2.html`: não há etiquetas por fechar, IDs duplicados, imagens sem `alt`, botões sem `type`, âncoras nem `aria-controls` em falta, nem caminhos locais inexistentes.
- **Teste de fumo em jsdom** (usei uma instalação de jsdom que já existia neste servidor, não instalei nada). Correu nas 4 páginas e não houve erros de JS. Verificou: a lista (8 datas) e o filtro de festivais (3); o mês (nov 2026, 2 dias com concerto) e a navegação até ao limite (abr 2027); o detalhe do dia; abrir o modal; o passo 1 vazio dar 3 erros; a data ocupada, pré-reservada e livre; avançar até ao passo 3; o email inválido ser recusado; o envio mostrar o resumo de 5 linhas; "Fazer outro pedido"; fechar o modal; a fachada de vídeo; o botão de faixa; os créditos; e a criação do `.ics`.
- As fontes respondem 200: Google Fonts (a Anybody serve `font-stretch: 50% 150%`, por isso o efeito de esticar funciona) e Fontshare (Cabinet Grotesk e Satoshi).
- `comparison-round-2.html` não tem `vh`, nem `height:100%` em `html`/`body`, nem recursos externos; as imagens usam caminhos locais absolutos e o fundo é transparente. A altura estimada a 728 px de largura é cerca de 1050 px.
- **Não vi nada renderizado.** Não usei browser, capturas de ecrã nem servidor, e o jsdom não faz layout. O enquadramento das fotos, o tamanho do título que estica no 06 e a sobreposição da colagem podem precisar de acertos depois de abrir as páginas num navegador.
- `animation-timeline: view()` (parallax) só funciona em Chromium recente; nos outros navegadores a imagem fica parada, sem partir nada.
- As observações dos sites de referência vêm do HTML público em 29/10/2026 e podem mudar.
- As fotografias são de outras bandas e públicos, só para mostrar a composição. Têm de ser substituídas por fotos da banda antes de publicar.
