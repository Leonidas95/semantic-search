import 'dotenv/config';
import Database from 'better-sqlite3';
import { defineConfig } from 'kysely-ctl';

export default defineConfig({
	dialect: 'better-sqlite3',
	dialectConfig: {
		database: new Database('articles.db'),
	},
	migrations: {
		migrationFolder: '../src/database/migrations',
	},
});
