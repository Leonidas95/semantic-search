import type { Kysely } from 'kysely';

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.createTable('article')
		.addColumn('id', 'varchar(36)', (col) => col.primaryKey())
		.addColumn('title', 'varchar(255)', (col) => col.notNull())
		.addColumn('content', 'text', (col) => col.notNull())
		.addColumn('url', 'varchar(2048)', (col) => col.notNull())
		.addColumn('source', 'varchar(255)', (col) => col.notNull())
		.addColumn('published_at', 'datetime', (col) => col.notNull())
		.addColumn('created_at', 'datetime', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
		.addColumn('updated_at', 'datetime', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
		.addColumn('deleted_at', 'datetime', (col) => col.defaultTo(null))
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.dropTable('article').execute();
}
