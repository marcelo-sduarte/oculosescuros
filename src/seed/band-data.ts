/**
 * Real content of the band, confirmed by Marcelo on 4 Dec 2026.
 * Photos: the band's own pictures (public/band/photos), not illustrative.
 */
export type BandPhotoKey =
  | 'banda-guitarras' | 'percussao-trio' | 'teclado-bateria' | 'percussao-surdo' | 'baixo-guitarra' | 'foto-oficial' | 'pre-carnaval-2027'

export const bandPhotos: Record<BandPhotoKey, { title: string; alt: string }> = {
  'banda-guitarras': { title: 'Baixo, voz e guitarra', alt: 'Kethia, Thays e Filipe com baixo e guitarra num jardim.' },
  'percussao-trio': { title: 'Percussão', alt: 'Cledson, Thays e Mirian com repiques e timbal num jardim.' },
  'teclado-bateria': { title: 'Teclado e bateria', alt: 'Felipe ao teclado, Thays e Marcelo com caixa e baquetas num jardim.' },
  'percussao-surdo': { title: 'Surdo no ar', alt: 'Cledson levanta um surdo ao lado de Thays e Mirian.' },
  'baixo-guitarra': { title: 'Baixo e guitarra', alt: 'Kethia no baixo e Filipe na guitarra, costas com costas.' },
  'foto-oficial': { title: 'Foto oficial', alt: 'Os integrantes da Óculos Escuros de óculos escuros, a preto e branco, com o logo por cima.' },
  'pre-carnaval-2027': { title: 'Cartaz Pré-Carnaval 2027', alt: 'Cartaz do Pré-Carnaval 2027: 9 de janeiro, 21h, Casa do Artista Amador, Louro, Vila Nova de Famalicão.' },
}

export const bandMembers: { key: string; name: string; role: string; group: 'banda' | 'tecnica' }[] = [
  { key: 'thays', name: 'Thays Fiorin', role: 'Voz', group: 'banda' },
  { key: 'cledson', name: 'Cledson Raposo', role: 'Percussão e direção musical', group: 'banda' },
  { key: 'mirian', name: 'Mirian Regina', role: 'Percussão', group: 'banda' },
  { key: 'marcelo', name: 'Marcelo Duarte', role: 'Bateria', group: 'banda' },
  { key: 'kethia', name: 'Kethia Raposo', role: 'Baixo', group: 'banda' },
  { key: 'filipe', name: 'Filipe Rodrigues', role: 'Guitarra', group: 'banda' },
  { key: 'felipe', name: 'Felipe Pinheiro', role: 'Teclados', group: 'banda' },
  { key: 'herick', name: 'Herick Coutinho', role: 'Técnico de áudio', group: 'tecnica' },
  { key: 'andre', name: 'André Silva', role: 'Técnico de áudio', group: 'tecnica' },
]

export const bandConcerts = [
  {
    key: 'pre-carnaval-2027',
    date: '2027-01-09',
    time: '21:00',
    city: 'Vila Nova de Famalicão',
    venue: 'Pré-Carnaval 2027 · Casa do Artista Amador, Louro',
    type: 'clube' as const,
    ticketStatus: 'bilhetes' as const,
    photo: 'pre-carnaval-2027' as BandPhotoKey,
  },
]

export const SPOTIFY_URL = 'https://open.spotify.com/artist/65q4m0kjz1ZwrLvVYPiLdZ'
export const INSTAGRAM_URL = 'https://www.instagram.com/axeoculosescuros/'

/** Original songs recorded for the album (GravacaoAlbum, FX01–FX08). */
export const bandRelease = {
  key: 'album-autorais',
  title: 'Viver é diferente de estar Vivo',
  kind: 'Álbum' as const,
  cover: 'foto-oficial' as BandPhotoKey,
  tracks: [
    'Óculos Escuros', 'Ponte Pra Nós Dois', 'Corre', 'Que Onda É Essa', 'Amar e Ser Amada', 'Borderline', 'Gratidão', 'Adestrei Meu Coração',
  ].map((title) => ({ title })),
  links: [{ label: 'Spotify', url: SPOTIFY_URL }],
}

export const bandSite = {
  bookingPhone: '+351 927 408 400',
  bookingIntro: 'Três passos, dois minutos. No fim, envie o pedido à banda pelo WhatsApp.',
  heroLede: 'A primeira banda de Axé Music de Portugal. Trazemos um pouco do Carnaval do Brasil, com os sucessos do axé e do samba-reggae.',
  heroImage: 'percussao-trio' as BandPhotoKey,
  hireImage: 'banda-guitarras' as BandPhotoKey,
  bookingImage: 'teclado-bateria' as BandPhotoKey,
  agendaNote: 'Próximas datas da banda. Siga o Instagram para novidades.',
  videoNote: null,
  socials: [
    { label: 'Instagram @axeoculosescuros', url: INSTAGRAM_URL },
    { label: 'Spotify', url: SPOTIFY_URL },
  ],
}
