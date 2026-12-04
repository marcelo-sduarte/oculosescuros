import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

/** Data only: corrected names given by the band. Only rows still holding the old name change. */
const RENAMES: [string, string][] = [
  ['Thays Fiorin', 'Thais Rosaf'],
  ['Filipe Rodrigues', 'Filipe Damato'],
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [from, to] of RENAMES) {
    await db.run(sql`UPDATE \`members\` SET \`name\` = ${to} WHERE \`name\` = ${from};`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const [from, to] of RENAMES) {
    await db.run(sql`UPDATE \`members\` SET \`name\` = ${from} WHERE \`name\` = ${to};`)
  }
}
