import { Injectable } from '@nestjs/common';
import { Database } from 'src/database';
import { ArticleRepository } from '../application/repositories/article.repository';
import { ArticleModel } from './article.table';

@Injectable()
export class ArticleRepositoryDb implements ArticleRepository {
	constructor(private readonly database: Database) {}

	async create(
		article: Pick<ArticleModel, 'id' | 'title' | 'content' | 'url' | 'source' | 'published_at'>,
	): Promise<void> {
		await this.database
			.insertInto('article')
			.values({
				id: article.id,
				title: article.title,
				content: article.content,
				url: article.url,
				source: article.source,
				published_at: article.published_at,
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			})
			.execute();
	}

	async findByUrl(url: string): Promise<ArticleModel | undefined> {
		return this.database
			.selectFrom('article')
			.selectAll()
			.where('url', '=', url)
			.executeTakeFirst();
	}

	async findById(id: string): Promise<ArticleModel | undefined> {
		return this.database.selectFrom('article').selectAll().where('id', '=', id).executeTakeFirst();
	}

	async findAll(): Promise<ArticleModel[]> {
		return this.database
			.selectFrom('article')
			.selectAll()
			.orderBy('published_at', 'desc')
			.execute();
	}
}
