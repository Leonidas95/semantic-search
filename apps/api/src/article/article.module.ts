import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ArticleRepository } from './application/repositories/article.repository';
import { ArticleRepositoryDb } from './infra/article.repository.db';

@Module({
	imports: [DatabaseModule],
	providers: [{ provide: ArticleRepository, useClass: ArticleRepositoryDb }],
	exports: [{ provide: ArticleRepository, useClass: ArticleRepositoryDb }],
})
export class ArticleModule {}
