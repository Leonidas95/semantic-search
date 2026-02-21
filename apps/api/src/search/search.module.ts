import { Module } from '@nestjs/common';
import { ArticleModule } from '../article/article.module';
import { VectorModule } from '../vector/vector.module';
import { SearchController } from './application/queries/search.controller';
import { SearchUseCase } from './application/queries/search.use-case';
import { EmbeddingService } from './application/services/embedding.service';
import { EmbeddingServiceTransformersSmall } from './infra/embedding.service.transformers-small';

@Module({
	imports: [VectorModule, ArticleModule],
	controllers: [SearchController],
	providers: [
		SearchUseCase,
		{ provide: EmbeddingService, useClass: EmbeddingServiceTransformersSmall },
	],
})
export class SearchModule {}
