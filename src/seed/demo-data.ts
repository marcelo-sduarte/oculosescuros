/**
 * Demo content from the approved Ribalta prototype (designs/09-holofote-ribalta + assets/round2.js).
 * Everything here is illustrative: dates, venues, tracks, videos and availability are fictitious,
 * and the photos are Wikimedia Commons pictures of other bands (credited, flagged "ilustrativa").
 * The only real facts are the band name and the Instagram account.
 */
import type { GigType, HoldState, TicketStatus } from '../lib/constants'

export type DemoPhotoKey =
  | 'stage-lights' | 'band-festival-evening' | 'guitarist-blue' | 'bongo-hands' | 'conga-hand' | 'hands-daylight'
  | 'band-stage-violet' | 'stadium-sunset' | 'samba-rua' | 'hands-backlit' | 'phone-lights'

/** Alt texts for the illustrative photos (credits come from public/demo/photos/credits.json). */
export const demoPhotos: Record<DemoPhotoKey, string> = {
  'stage-lights': 'Palco à noite com focos de luz sobre o público (fotografia ilustrativa).',
  'band-festival-evening': 'Banda a tocar num palco exterior ao fim da tarde (fotografia ilustrativa).',
  'guitarist-blue': 'Guitarrista em palco sob luz azul (fotografia ilustrativa).',
  'bongo-hands': 'Mãos a tocar bongós em palco (fotografia ilustrativa).',
  'conga-hand': 'Mão sobre congas (fotografia ilustrativa).',
  'hands-daylight': 'Público de braços no ar num concerto ao ar livre (fotografia ilustrativa).',
  'band-stage-violet': 'Banda em palco com luz violeta (fotografia ilustrativa).',
  'stadium-sunset': 'Concerto num estádio ao pôr do sol (fotografia ilustrativa).',
  'samba-rua': 'Bloco de rua com percussão (fotografia ilustrativa).',
  'hands-backlit': 'Mãos no ar em contraluz num concerto (fotografia ilustrativa).',
  'phone-lights': 'Público com as luzes dos telemóveis acesas (fotografia ilustrativa).',
}

export const demoConcerts: {
  key: string; date: string; time: string; city: string; venue: string; type: GigType; ticketStatus: TicketStatus; photo: DemoPhotoKey
}[] = [
  { key: 'g1', date: '2026-11-14', time: '22:30', city: 'Lisboa', venue: 'Cais do Som', type: 'clube', ticketStatus: 'bilhetes', photo: 'stage-lights' },
  { key: 'g2', date: '2026-11-22', time: '17:00', city: 'Porto', venue: 'Jardim do Rio', type: 'rua', ticketStatus: 'livre', photo: 'hands-daylight' },
  { key: 'g3', date: '2026-12-05', time: '23:00', city: 'Madrid', venue: 'Sala Trópico', type: 'clube', ticketStatus: 'poucos', photo: 'band-stage-violet' },
  { key: 'g4', date: '2026-12-31', time: '23:30', city: 'Salvador', venue: 'Réveillon no Farol', type: 'festival', ticketStatus: 'bilhetes', photo: 'stadium-sunset' },
  { key: 'g5', date: '2027-01-16', time: '21:30', city: 'Coimbra', venue: 'Teatro do Largo', type: 'clube', ticketStatus: 'esgotado', photo: 'guitarist-blue' },
  { key: 'g6', date: '2027-02-06', time: '16:00', city: 'Recife', venue: 'Bloco na Rua da Aurora', type: 'rua', ticketStatus: 'livre', photo: 'samba-rua' },
  { key: 'g7', date: '2027-02-13', time: '18:00', city: 'Salvador', venue: 'Circuito da Orla', type: 'festival', ticketStatus: 'bilhetes', photo: 'hands-backlit' },
  { key: 'g8', date: '2027-03-20', time: '22:00', city: 'Faro', venue: 'Festival Maré Alta', type: 'festival', ticketStatus: 'breve', photo: 'phone-lights' },
]

export const demoHolds: { key: string; date: string; state: HoldState }[] = [
  { key: 'h1', date: '2026-11-28', state: 'pre' },
  { key: 'h2', date: '2026-12-12', state: 'pre' },
  { key: 'h3', date: '2027-01-30', state: 'pre' },
  { key: 'h4', date: '2027-04-10', state: 'ocupado' },
]

export const demoRelease = {
  key: 'r1',
  title: 'Lente Azul',
  kind: 'EP' as const,
  cover: 'conga-hand' as DemoPhotoKey,
  tracks: [
    { title: 'Sol na lente', duration: '3:41' },
    { title: 'Conga rosa', duration: '4:02' },
    { title: 'Vê-se melhor', duration: '3:18' },
    { title: 'Maré alta', duration: '5:10' },
  ],
  links: [{ label: 'Spotify' }, { label: 'Apple Music' }, { label: 'YouTube' }],
}

export const demoVideos: { key: string; title: string; meta: string; thumbnail: DemoPhotoKey; order: number }[] = [
  { key: 'v1', title: 'Festival de verão', meta: 'Concerto completo · 52 min', thumbnail: 'band-festival-evening', order: 1 },
  { key: 'v2', title: 'Sala cheia, luz azul', meta: 'Três temas · 14 min', thumbnail: 'guitarist-blue', order: 2 },
  { key: 'v3', title: 'Percussão de perto', meta: 'Ensaio · 6 min', thumbnail: 'bongo-hands', order: 3 },
]

export const demoSite = {
  bandName: 'Óculos Escuros',
  season: '2026/27',
  heroLede: 'Concertos em sala, festivais e festas privadas. Quando as luzes acendem, a banda está no palco.',
  heroImage: 'stage-lights' as DemoPhotoKey,
  agendaNote: 'Datas de demonstração, agrupadas por mês. No site real vêm da agenda que a banda edita no CMS.',
  videoNote: 'Três sessões demo. O vídeo só carrega quando alguém carrega no play.',
  hireTitle: 'Tem uma data\nem mente?',
  hireImage: 'hands-daylight' as DemoPhotoKey,
  bookingWindowEnd: '2027-12-31',
  formats: [
    { title: 'Festivais e palcos', description: 'Concerto completo com equipa técnica', eventType: 'Festival' as const },
    { title: 'Salas e clubes', description: 'Formato noite, dois sets', eventType: 'Sala ou clube' as const },
    { title: 'Eventos privados', description: 'Casamentos, empresas, festas populares', eventType: 'Casamento' as const },
  ],
  bookingIntro: 'Três passos, dois minutos. Nesta versão de demonstração o pedido não é enviado.',
  bookingImage: 'stage-lights' as DemoPhotoKey,
  // Real: the band's Instagram. Booking and press emails stay empty until the band confirms them.
  socials: [{ label: 'Instagram @axeoculosescuros', url: 'https://www.instagram.com/axeoculosescuros/' }],
}
