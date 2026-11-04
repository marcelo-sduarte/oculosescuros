# Óculos Escuros: estudo de design (ronda 1, 4 conceitos de homepage)

> **Nota:** esta é a documentação da **ronda 1**, que não foi aprovada. A ronda 2 (conceitos 05–08, com fotografia) está em [`ROUND-2.md`](ROUND-2.md) e é a que aparece primeiro em `index.html`.

Estes são protótipos locais em HTML, CSS e JS para um futuro site em **Next.js + Payload CMS**. Ainda não há framework, base de dados nem Payload instalados: estes ficheiros servem só para escolher uma direção visual e definir o modelo de conteúdo.

- `index.html`: galeria com links para os 4 conceitos.
- `comparison.html`: comparação visual autónoma (miniaturas + painel de detalhes), pensada para ser mostrada inline.
- `01-trio-eletrico/`, `02-sol-a-pino/`, `03-lente/`, `04-contratar/`: cada pasta tem `index.html`, `style.css` e `app.js`.
- `assets/`: o logo (original intacto + versões redimensionadas em PNG/WebP, sem cortes nem alterações), `base.css` (acessibilidade comum) e `shared.js` (formulários, `.ics`, fachada de vídeo, pad de percussão, filtros).

Os ficheiros abrem diretamente no navegador, sem servidor. As fontes vêm do Google Fonts e há fallbacks de sistema quando não há rede.

> **Dados de demonstração.** Todos os concertos, faixas, vídeos, formatos, disponibilidades e tempos de resposta são fictícios e estão marcados como "demo" na interface. Os formulários validam os campos, mas **não enviam nada**: dizem explicitamente que é um protótipo. O único dado real é o Instagram.

---

## O que se sabe da banda (confirmado e inferido)

| | Fonte | Estado |
|---|---|---|
| Nome "Óculos Escuros" e o logo | Ficheiro do logo fornecido | **Confirmado** |
| Instagram `@axeoculosescuros` | Indicado pelo utilizador | **Confirmado** e usado como link real nos 4 conceitos |
| O título público da página do Instagram é "🕶️Óculos Escuros (@axeoculosescuros) • Instagram photos and videos" | WebFetch de https://www.instagram.com/axeoculosescuros/ | **Observado**, mas foi a única coisa visível |
| Bio, fotos, publicações, número de seguidores, concertos | Não estavam acessíveis: o Instagram só devolveu o título sem sessão iniciada. Não tentei contornar o login nem fazer scraping | **Desconhecido** |
| Género "axé" | Só a partir do handle (`axe…`) e das congas no logo | **Inferido, por confirmar.** O texto dos protótipos evita nomear o género |
| Carácter festivo, tropical e percussivo | Congas, folhas tropicais, hibisco e letras insufladas do logo | **Inferido** |
| Nacionalidade e variante do português | O pedido **não** indica a nacionalidade da banda (uma versão anterior deste README dizia, por engano, que o pedido falava em "banda portuguesa"). O handle `axe…` sugere axé, que é baiano, mas isso também não confirma nada | **Por confirmar.** A interface está em pt-PT ("contactos", "bilhetes") só por defeito. O Payload permite acrescentar `pt-BR` |

Uma pesquisa web por "axeoculosescuros" / "Axé Óculos Escuros" não devolveu nenhuma página sobre a banda.

---

## Referências: o que observei e o que interpretei

**Método e limites:** descarreguei o HTML público das homepages (`curl`) e usei a extração de texto do WebFetch. Daí retirei estrutura, textos, nomes de ficheiros de imagem, famílias tipográficas e valores hex. **Não vi capturas de ecrã renderizadas**, por isso não afirmo nada sobre o aspeto visual exato para além do que está no código. Nenhum conceito copia logos, textos, imagens nem fontes proprietárias destes sites.

### Conceito 1 · Trio Elétrico ← BaianaSystem
- URLs: https://baianasystem.com.br/ e https://baianasystem.com.br/agenda/
- **Observado:** o menu usa imagens ilustradas em vez de só texto. Os ficheiros chamam-se `mascara-baianasystem-menu-1.png`, `menu-guitar-site-1.png`/`-3.png`, e uma das imagens tem a classe `elementor-animation-bob`. A navegação está em português (Biografia, Álbuns, Singles, Agenda, Selo | Loja, Contato) e os créditos de fotografia aparecem visíveis na homepage. A agenda é uma lista densa e repetitiva: "04 Jul 2026 · Village 2026 · Jockey Club Brasileiro · Rio de Janeiro · ingressos".
- **Interpretação:** os objetos do próprio logo (peles de conga) passam a ser a navegação. A agenda torna-se um "percurso" de paragens de trio elétrico, uma metáfora de carnaval de rua que encaixa no handle "axé".

### Conceito 2 · Sol a Pino ← Bomba Estéreo
- URL: https://www.bombaestereo.com/
- **Observado:** as cores mais frequentes no HTML são todas laranjas (`#ffb569`, `#ffb468`, `#fead60`, `#ff7800`, `#f05901`). As variáveis declaram `--font-display: 'Alfa Slab One'` e `--font-primary: 'Inter'`. Há um bloco de identidade em caixa alta com quebras manuais ("THE CARIBBEAN; THE COLORS, FRUITS, SOUNDS, AND CULTURE OF THIS REGION"), o alt "cursor personalziado" indica um cursor próprio e a interface mistura espanhol e inglês.
- **Interpretação:** uma só cor quente como ambiente e uma frase-manifesto como herói. Mudei a família (Bricolage Grotesque com larguras variáveis em vez de slab), a frase e o tom do laranja. O cursor de óculos é **opcional e vem desligado**.

### Conceito 3 · Lente ← Khruangbin
- URLs: https://www.khruangbin.com/ e https://www.khruangbin.com/tour
- **Observado:** a homepage é uma página de entrada com imagem de fundo e um único link "Enter" para `/lobby`. Em `/tour`, cada data é uma linha simples (ex.: "Mar 19 - 21 · Bogotá, Colombia · Estéreo Picnic Festival · Tickets") e as únicas cores no HTML são `#000`, `#fff` e `#2e2e2e`. O site foi feito pela BubbleUp.
- **Interpretação:** guardei o gesto de "entrar", mas sem portão que bloqueie o conteúdo (por acessibilidade e SEO). É um interruptor opcional "Pôr os óculos" que tinge o site. A agenda é uma tabela sóbria.

### Conceito 4 · Contratar ← Olodum + Capitão Fausto
- URLs: https://www.olodum.com.br/ e https://www.capitaofausto.com/
- **Observado (Olodum):** o herói "Banda Olodum" tem o slogan "A melhor banda percussiva do planeta" e o botão **"Contrate nosso show"**. Segue-se uma grelha de nove blocos de imagem. A agenda são cartões com miniatura, data e hora, local e "Compre Agora", todos de um evento recorrente (Benção do Olodum, 19h, Pelourinho). Este site devolveu 406 ao `curl`; li-o pelo WebFetch.
- **Observado (Capitão Fausto, banda portuguesa):** navegação em minúsculas ("loja", "agenda", "contactos") e os contactos de management e de booking (nome, email, telefone) estão na própria homepage.
- **Interpretação:** uma homepage pensada para quem contrata, com formatos, disponibilidade e pedido por passos, e os contactos à vista. **Não inventei contactos:** aparecem como "a confirmar pela banda".

Também vi, mas não usei: Vampire Weekend (https://www.vampireweekend.com/, FuturaBold preto e branco), Tank and the Bangas, Ezra Collective, Parcels, BADBADNOTGOOD e Daniela Mercury. O domínio dinodsantiago.com redireciona para um site de apostas, por isso ignorei-o.

---

## Planos de design (tokens · tipo · layout · assinatura)

O que mudei depois da autocrítica:
- Tirei do Contratar uma fila de "números grandes + legenda" (3 formatos / 3 passos / 48h), porque era um padrão de template e o "48h" era uma promessa inventada.
- A Lente começou como um portão que bloqueava o conteúdo e passou a interruptor opcional.
- As datas demo estavam em 2026 já passado e passaram para 2027.
- Corrigi contrastes: rosa e verde do Trio mais escuros; no Sol a Pino, a linha clara sobre laranja (2,6:1) passou a "autocolante" com fundo de tinta; o hibisco na Lente e no Contratar ficou mais escuro.

### 1 · Trio Elétrico (recomendado como base)
- **Cor:** noite `#06123a`, armação `#0a1f5c`, conga `#ffc21a`, rosa `#ff2d78` (secção de contratação a `#c8155a`), folha `#157a36`, hibisco `#c9330c`, pele `#fff6e5`.
- **Tipo:** Bungee (letreiro de camião, usada só em títulos e no LED), Figtree (texto), DM Mono (datas e etiquetas).
- **Layout:**
  ```
  [logo] (Agenda)(Som)(Ao vivo)(Contratar)   ← peles de conga
  ░░ raios ░░ [ LOGO GRANDE ] ░░
  [ colunas | colunas | colunas | colunas ]
  [ LED: próxima paragem ··· ] [parar]
     ●        ●        ●                    ← trio
  ==== O PERCURSO ======●=====●=====●====→  (fundo amarelo, filtros)
  [ pad de 5 congas ]   [ repertório demo ]
  [ ecrã de vídeo (fachada) ]
  [ Leva o trio à tua festa | formulário ]
  [ rodapé verde · Instagram ]
  ```
- **Assinatura:** o logo "em cima" de um trio elétrico e a agenda como percurso.
- **Interações:** pausa do letreiro, filtro por tipo, setas do percurso, `.ics` real, pad de percussão sintetizado (teclas A–G) e formulário honesto.

### 2 · Sol a Pino
- **Cor:** sol `#ff6b1a`, sol alto `#ffa04d`, tinta `#2a0e05`, leite `#fff1e0`, lente `#1b3fd8` (só no foco e no cursor).
- **Tipo:** Bricolage Grotesque com `wdth` entre 75 e 100 (cada linha do manifesto tem a sua largura) e Instrument Sans.
- **Layout:** manifesto de 4 linhas com o logo inline ("A FESTA / VÊ-SE MELHOR / DE [logo] / POSTOS."), faixa "sol a pino", linhas de datas com numerais enormes que invertem as cores no hover, faixa em destaque com forma de onda estática, vídeo, e contratação como frase para completar.
- **Assinatura:** a frase-manifesto e o formulário em forma de frase ("Olá, chamo-me ___ e quero…").

### 3 · Lente
- **Cor (sol):** céu `#e6f2ff`, armação `#0b2e8a`, lente `#3d78f0` a `#0a35a8`, hibisco `#c2300b`. **Cor (óculos):** `#050f2c`, `#0b1d4e`, texto `#dbe7ff`, conga `#ffc23d`.
- **Tipo:** Unbounded (redonda e larga, ecoa as letras insufladas do logo) e Manrope.
- **Layout:** logo, uma linha de texto e depois o **par de lentes**: a lente esquerda mostra o próximo concerto, a direita o vídeo ao vivo. Abaixo vêm a agenda em tabela, três "reflexos" de faixas e um formulário com chips.
- **Assinatura:** o interruptor "Pôr os óculos" muda todo o tema, com um reflexo a varrer as lentes. A escolha fica em `localStorage` e, por defeito, segue `prefers-color-scheme`.

### 4 · Contratar
- **Cor:** folha `#0f5a2e`, papel `#fffdf5`, tinta `#0a1a10`, hibisco `#c9330c`, conga `#ffc21a`, mais rosa e lente para as sombras dos cartões.
- **Tipo:** Archivo (largura de 62 a 125: condensada nos títulos, expandida em "contactos") e Spline Sans Mono para fichas técnicas.
- **Layout:** logo com o título "Contrate a festa. Nós levamos as congas.", três cartões de formato com ficha (duração, espaço, som), calendário de disponibilidade ao lado do pedido em 3 passos (os passos são uma sequência real, por isso estão numerados), vídeo com kit de imprensa, agenda compacta e contactos.
- **Assinatura:** escolher um dia livre no calendário preenche a data do pedido. "Escolher este formato" preenche o passo 1.

---

## Recomendação

Usar o **Trio Elétrico como homepage e identidade**: é o único conceito que nasce do próprio mundo do logo (congas, carnaval de rua) e não de uma convenção de sites de bandas. A ele junta-se o **pedido por passos e o calendário do Contratar numa página `/contratar`**, que é o conceito mais útil para gerar trabalho pago. A **Lente** fica como funcionalidade lúdica para depois (o interruptor de óculos funciona como tema alternativo de qualquer conceito). O **Sol a Pino** é a alternativa mais "editorial", se a banda preferir algo mais sóbrio do que o logo.

---

## Arquitetura Payload CMS (proposta, **não implementada**)

**Stack:** Next.js (App Router) + Payload 3 instalado na mesma app, Postgres (ou SQLite no início), armazenamento de media em S3/R2 e envio de email com o adaptador de email do Payload (SMTP/Resend).

**Coleções**
- `concerts`: título, data de início e de fim, hora, local, cidade, país, `tipo` (arraial/festival/bloco/privado), `estadoBilhetes` (em breve/à venda/esgotado/entrada livre), `urlBilhetes`, `publico` (bool, para eventos privados que não aparecem na agenda) e notas. Hooks separam próximas e passadas e geram JSON-LD `MusicEvent`.
- `releases`: título, tipo (single/EP/álbum/ao vivo), capa, data e `links[]` {plataforma, url}.
- `videos`: título, ID do YouTube, miniatura própria (opcional) e `aoVivo` (bool).
- `formats`: nome, descrição, duração, espaço, som e PDF do rider.
- `availability`: data, estado (livre/pré-reservado/ocupado) e nota interna. A leitura pública devolve **só data e estado**.
- `booking-requests`: formato, público, data, local, espaço, nome, entidade, email, notas, consentimento RGPD e estado (novo → em contacto → proposta enviada → fechado/recusado). `create` só passa por um endpoint com honeypot, Turnstile e limite de pedidos; `read` só para os papéis admin/booking.
- `media`: upload com `alt` obrigatório, `credito` e `licenca` (evita imagens sem licença verificada).
- `pages`: `layout` construído com blocos.
- `users`: papéis admin, editor e booking.

**Globais:** `site-settings` (redes sociais, incluindo `instagram: https://www.instagram.com/axeoculosescuros/`, contactos de booking/management/imprensa, SEO), `homepage` (variante do herói, concerto e vídeo em destaque, linhas do manifesto), `theme` (tokens sol/óculos), `navigation` e `footer`.

**Blocos:** Hero (variantes trio/manifesto/lentes), Agenda (filtros por tipo, limite), Percurso, Manifesto, MusicHighlight, VideoFacade, BookingForm, Formats, AvailabilityCalendar, PercussionPad, PressKit e RichText.

**Localização:** `localization: { locales: ['pt', 'en'], defaultLocale: 'pt', fallback: true }`, com rotas Next `/[locale]/…`. Os textos, descrições e linhas do manifesto são campos `localized`; datas, URLs e media não são. Se a banda for brasileira, basta acrescentar `pt-BR`.

**Fluxo de contratação:** formulário → Server Action → validação (zod) → `payload.create({ collection: 'booking-requests' })` → email para a banda e confirmação automática para o organizador. Só nessa altura a interface mostra "Pedido enviado", e só se a gravação tiver mesmo corrido bem.

---

## Funcionalidades priorizadas

Os esforços são estimativas para uma pessoa e assumem o Next.js + Payload já montados.

| Prioridade | Funcionalidade | Esforço | Dados ou decisões necessários |
|---|---|---|---|
| **P0 (lançamento)** | Agenda com próximas/passadas, `.ics` e JSON-LD | 1–2 dias | Datas reais, locais, links de bilhetes |
| P0 | Pedido de contratação com email e estados | 2–3 dias | Email de destino, texto RGPD, chave Turnstile |
| P0 | Links de música e vídeo (fachada `youtube-nocookie`) | 1 dia | URLs das plataformas e IDs do YouTube |
| P0 | Contactos, Instagram real, SEO e OG image com o logo | ½ dia | Contactos confirmados |
| P0 | PT + EN | 1 dia (+ tradução) | Textos traduzidos |
| P1 | Interruptor de tema "Pôr os óculos" | ½–1 dia | Nenhuns (só tokens) |
| P1 | Pad de percussão (já protótipado com som sintetizado) | 1 dia sintetizado; 2–3 com amostras | Para soar à banda: 5–8 gravações curtas das congas (OGG/WAV, direitos da banda) |
| P1 | Calendário de disponibilidade | 2–3 dias | A banda tem de o manter atualizado; decidir o que é público |
| P1 | Kit de imprensa (rider, fotos, bio) | 1 dia | PDFs e fotos com crédito e licença |
| P2 | Mapa do percurso (concertos passados num mapa) | 2 dias | Coordenadas dos locais; tiles com licença (ex.: OpenStreetMap com atribuição) |
| P2 | Newsletter | ½–1 dia | Fornecedor (Buttondown/Brevo), consentimento |
| P2 | Publicações do Instagram no site | 1 dia se forem escolhidas à mão; 2–3 com a API | A API Instagram Graph exige conta Business/Creator e um token renovável. Recomendo curadoria manual no Payload. **Nada de scraping** |
| P3 | "Pede uma música" ou votação de setlist | 2–3 dias | Moderação, limites anti-abuso |
| P3 | Loja de merch | Variável | Shopify/Stripe, stock, envios |

---

## Acessibilidade e comportamento

- Há link para saltar para o conteúdo, `:focus-visible` em todos os conceitos, labels em todos os campos (sr-only no formulário-frase), mensagens de erro ligadas por `aria-describedby` e um estado `role="status"`.
- `prefers-reduced-motion` desliga os raios a rodar, o letreiro (passa a texto estático), as faixas em movimento, o reflexo das lentes e o cursor de óculos.
- O letreiro LED tem botão de pausa.
- **Não há som automático:** o pad usa Web Audio e só cria o `AudioContext` depois de um toque ou de uma tecla.
- Os vídeos não carregam nada sem clique.
- Os contrastes principais foram verificados com a fórmula WCAG (texto normal ≥ 4,5:1). As exceções são só texto grande ou decorativo.

## Validação feita e limites

- `node --check` passou em todos os `.js`.
- Um script Python (`html.parser`) verificou etiquetas não fechadas, IDs duplicados, campos sem label, âncoras internas e caminhos locais de `src`/`href`/`srcset`. Os únicos avisos foram falsos positivos (vírgulas nos URLs do Google Fonts).
- Os 4 URLs do Google Fonts respondem 200.
- `comparison.html` não tem `vh`, nem `height:100%`, nem recursos externos. As imagens usam caminhos absolutos locais.
- **Não vi as páginas renderizadas** (não usei browser, capturas de ecrã nem servidor). O layout foi verificado só pela leitura do código, por isso pode haver pequenos acertos visuais a fazer depois de as abrir.
