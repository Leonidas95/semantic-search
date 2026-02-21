/** biome-ignore-all lint/suspicious/noConsole: needed for logging */
import { NestFactory } from '@nestjs/core';
import { v4 as uuidv4 } from 'uuid';
import { AppModule } from '../src/app.module';
import { ArticleRepository } from '../src/article/application/repositories/article.repository';
import { EmbeddingService } from '../src/search/application/services/embedding.service';
import { VectorRepository } from '../src/vector/application/repositories/vector.repository';
import { fetchFeed } from './rss.helper';

const FEED_URLS = [
	'https://vsd.fr/actu-people/feed/',
	'https://vsd.fr/tele/feed/',
	'https://vsd.fr/societe/feed/',
	'https://vsd.fr/culture/feed/',
	'https://vsd.fr/loisirs/feed/',
	'https://public.fr/feed',
	'https://public.fr/people/feed',
	'https://public.fr/tele/feed',
	'https://public.fr/faits-divers/feed',
	'https://public.fr/lifestyle/feed',
];

async function bootstrap() {
	const app = await NestFactory.createApplicationContext(AppModule);

	const articleRepository = app.get(ArticleRepository);
	const vectorRepository = app.get(VectorRepository);
	const embeddingService = app.get(EmbeddingService);

	for (const url of FEED_URLS) {
		console.log(`Fetching feed: ${url}`);
		const items = await fetchFeed(url);
		console.log(`Found ${items.length} items`);

		for (const item of items) {
			if (!item.link || !item.title || !item.content) {
				console.log(`Skipping incomplete item: ${item.title}`);
				continue;
			}

			const existing = await articleRepository.findByUrl(item.link);
			if (existing) {
				console.log(`Article already exists: ${item.title}`);
				continue;
			}

			const articleId = uuidv4();
			const article = {
				id: articleId,
				title: item.title,
				content: item.content,
				url: item.link,
				source: new URL(url).hostname,
				published_at: item.isoDate || new Date().toISOString(),
			};

			try {
				await articleRepository.create(article);
			} catch (e) {
				console.error(`Failed to save article ${item.title}:`, e);
				continue;
			}

			// Simple chunking by paragraphs or max length
			const cleanContent = item.contentSnippet || item.content.replace(/<[^>]*>?/gm, '');
			const words = cleanContent.split(/\s+/);
			const CHUNK_SIZE = 400;
			const chunks: string[] = [];

			for (let i = 0; i < words.length; i += CHUNK_SIZE) {
				chunks.push(words.slice(i, i + CHUNK_SIZE).join(' '));
			}

			// Generate Embeddings & Save to Vector Store
			const ids: string[] = [];
			const embeddings: number[][] = [];
			const metadatas: any[] = [];
			const documents: string[] = [];

			for (let i = 0; i < chunks.length; i++) {
				const chunkText = chunks[i];
				if (chunkText.length < 50) continue; // Skip very small chunks

				const embedding = await embeddingService.generateEmbedding(chunkText);

				ids.push(`${articleId}_${i}`);
				embeddings.push(embedding);
				metadatas.push({
					articleId,
					title: article.title,
					url: article.url,
					source: article.source,
					publishedAt: article.published_at,
					chunkIndex: i,
				});
				documents.push(chunkText);
			}

			await vectorRepository.addDocuments({ ids, embeddings, metadatas, documents });
		}
	}

	console.log('Import completed.');
	await app.close();
	process.exit(0);
}

bootstrap();
