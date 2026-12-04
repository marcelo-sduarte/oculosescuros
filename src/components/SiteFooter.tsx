import { telHref } from '@/lib/booking'
import type { Credit, SiteSettings } from '@/lib/types'

const pending = 'email a confirmar pela banda'

export function SiteFooter({ site, credits }: { site: SiteSettings; credits: Credit[] }) {
  const anyIllustrative = credits.some((c) => c.illustrative)
  return (
    <footer className="foot" id="contactos">
      <picture className="foot-logo">
        <source srcSet="/brand/logo-320.webp" type="image/webp" />
        <img src="/brand/logo-320.png" width={320} height={268} alt={site.bandName} />
      </picture>
      <dl className="contacts">
        <div>
          <dt>Booking</dt>
          <dd>
            {site.bookingPhone || site.bookingEmail ? (
              <>
                {site.bookingPhone ? <a href={telHref(site.bookingPhone)}>{site.bookingPhone}</a> : null}
                {site.bookingPhone && site.bookingEmail ? ' · ' : null}
                {site.bookingEmail ? <a href={`mailto:${site.bookingEmail}`}>{site.bookingEmail}</a> : null}
              </>
            ) : (
              pending
            )}
          </dd>
        </div>
        <div>
          <dt>Imprensa</dt>
          <dd>{site.pressEmail ? <a href={`mailto:${site.pressEmail}`}>{site.pressEmail}</a> : pending}</dd>
        </div>
        <div>
          <dt>Redes</dt>
          <dd>
            {site.socials.length
              ? site.socials.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 ? ' · ' : ''}
                    <a href={s.url} rel="noopener">
                      {s.label}
                    </a>
                  </span>
                ))
              : 'a confirmar'}
          </dd>
        </div>
      </dl>
      {credits.length ? (
        <details className="credits">
          <summary>{anyIllustrative ? 'Fotografias ilustrativas (não são a banda) · créditos e licenças' : 'Créditos das fotografias'}</summary>
          <ul className="credits-list">
            {credits.map((c) => (
              <li key={c.key}>
                {c.sourceUrl ? (
                  <a href={c.sourceUrl} rel="noopener">
                    {c.title}
                  </a>
                ) : (
                  c.title
                )}
                {c.author ? ` · ${c.author}` : ''}
                {c.license ? ' · ' : ''}
                {c.license ? (
                  c.licenseUrl ? (
                    <a href={c.licenseUrl} rel="noopener license">
                      {c.license}
                    </a>
                  ) : (
                    c.license
                  )
                ) : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {site.demoNotices ? (
        <p className="foot-proto">Versão de demonstração: datas, faixas, vídeos e disponibilidade são fictícios, e as fotografias são de outras bandas.</p>
      ) : null}
    </footer>
  )
}
