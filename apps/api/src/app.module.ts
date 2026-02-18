import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ArticleModule } from './article/article.module';
import { DatabaseModule } from './database/database.module';

@Module({
	imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule, ArticleModule],
})
export class AppModule {}
