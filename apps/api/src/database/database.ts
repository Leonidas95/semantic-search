import { Injectable, OnModuleDestroy } from '@nestjs/common';
import SqliteDatabase from 'better-sqlite3';
import { Kysely, SqliteDialect } from 'kysely';
import { ArticleTable } from '../article/infra/article.table';

interface Tables {
	article: ArticleTable;
}

@Injectable()
export class Database extends Kysely<Tables> implements OnModuleDestroy {
	constructor() {
		super({
			dialect: new SqliteDialect({
				database: new SqliteDatabase('articles.db'),
			}),
		});
	}

	async onModuleDestroy() {
		await this.destroy();
	}
}
