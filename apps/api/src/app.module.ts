import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ArticleModule } from './article/article.module';
import { DatabaseModule } from './database/database.module';
import { SearchModule } from './search/search.module';
import { VectorModule } from './vector/vector.module';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		DatabaseModule,
		ArticleModule,
		VectorModule,
		SearchModule,
	],
})
export class AppModule {}
