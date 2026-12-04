import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

/** Data only: corrected spelling given by the band. A name edited in /admin is left alone. */
const OLD = 'Herick Coutinho'
const NEW = 'Herik Coutinho'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`UPDATE \`members\` SET \`name\` = ${NEW} WHERE \`name\` = ${OLD};`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`UPDATE \`members\` SET \`name\` = ${OLD} WHERE \`name\` = ${NEW};`)
}
