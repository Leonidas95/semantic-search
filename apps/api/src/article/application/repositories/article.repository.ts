import { ArticleModel } from 'src/article/infra/article.table';

export abstract class ArticleRepository {
	abstract create(
		article: Pick<ArticleModel, 'id' | 'title' | 'content' | 'url' | 'source' | 'published_at'>,
	): Promise<void>;
	abstract findByUrl(url: string): Promise<ArticleModel | undefined>;
	abstract findById(id: string): Promise<ArticleModel | undefined>;
	abstract findAll(): Promise<ArticleModel[]>;
}
