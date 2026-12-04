import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

/**
 * Data only: the new opening line asked for by the band, applied where the site still shows the
 * first one written by the seed. A line edited in /admin is left alone.
 */
const OLD = 'Axé, pagode baiano e muito Carnaval. Uma banda de brasileiros em Portugal que leva a festa de Salvador para o palco.'
const NEW = 'A primeira banda de Axé Music de Portugal. Trazemos um pouco do Carnaval do Brasil, com os sucessos do axé e do samba-reggae.'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`UPDATE \`site\` SET \`hero_lede\` = ${NEW} WHERE \`hero_lede\` = ${OLD};`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`UPDATE \`site\` SET \`hero_lede\` = ${OLD} WHERE \`hero_lede\` = ${NEW};`)
}
