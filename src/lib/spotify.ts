/**
 * Spotify embed URL for an open.spotify.com link (artist, album, track or playlist), or null.
 * "https://open.spotify.com/artist/65q4…?si=…" → "https://open.spotify.com/embed/artist/65q4…?theme=0"
 */
export function spotifyEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname !== 'open.spotify.com') return null
    const m = /^\/(?:intl-[a-z-]+\/)?(artist|album|track|playlist)\/([A-Za-z0-9]{22})\/?$/.exec(u.pathname)
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0` : null
  } catch {
    return null
  }
}
