# Vercel

The site runs on Vercel with a Turso database (SQLite in the cloud, same migrations as local) and Vercel Blob for uploaded images. Payload's guide: https://payloadcms.com/posts/guides/how-to-set-up-payload-with-sqlite-and-turso-for-deployment-on-vercel

## One-time setup

1. **Vercel › Add New › Project**, import `marcelo-sduarte/oculosescuros`. Framework: Next.js (detected). Leave the build command empty: Vercel runs the `vercel-build` script (`migrate` → `seed:first` → `build`).
2. **Storage › Create › Blob** in the project. This adds `BLOB_READ_WRITE_TOKEN`.
3. **Turso database**: in the Vercel Marketplace (Storage › Turso) or at turso.tech, create a database and copy its URL (`libsql://…turso.io`) and a token.
4. **Settings › Environment Variables** (Production and Preview):
   - `DATABASE_URL` = the `libsql://…` URL (or `TURSO_DATABASE_URL`, as the Turso integration names it)
   - `DATABASE_AUTH_TOKEN` = the Turso token (or `TURSO_AUTH_TOKEN`)
   - `PAYLOAD_SECRET` = a long random string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `NEXT_PUBLIC_SERVER_URL` = the site address, e.g. `https://oculos-escuros.vercel.app`
   - `ENABLE_EXPERIMENTAL_COREPACK` = `1` (uses the pnpm version pinned in `package.json`)
5. **Deploy.** The first build applies the migrations and loads the band's content (`seed:first`, which does nothing on later builds). Then open `/admin` to create the first user.
6. **Own domain**: Settings › Domains › add the domain, then set the DNS records Vercel shows at the registrar, and update `NEXT_PUBLIC_SERVER_URL`.

The old staging deploy on the home server only runs when the repository variable `STAGING_DEPLOY` is `true`.
