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

	// Process feeds in parallel (limited)
	await Promise.all(
		FEED_URLS.map(async (url) => {
			console.log(`Fetching feed: ${url}`);
			const items = await fetchFeed(url);
			console.log(`Found ${items.length} items for ${url}`);

			// Process articles within a feed with a bit of concurrency
			// We use a small batch size to avoid overwhelming memory/ONNX
			const BATCH_SIZE = 3;
			for (let i = 0; i < items.length; i += BATCH_SIZE) {
				const batch = items.slice(i, i + BATCH_SIZE);

				await Promise.all(
					batch.map(async (item) => {
						if (!item.link || !item.title || !item.content) {
							return;
						}

						const existing = await articleRepository.findByUrl(item.link);
						if (existing) {
							return;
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

							// --- Optimized Chunking ---
							const cleanContent = item.contentSnippet || item.content.replace(/<[^>]*>?/gm, '');
							const words = cleanContent.split(/\s+/);

							// Smaller chunk size for better granularity and to fit model token limits (512 tokens)
							// 256 words is safe for ~384-512 tokens
							const CHUNK_SIZE = 256;
							const OVERLAP_SIZE = 40;
							const chunks: string[] = [];

							if (words.length <= CHUNK_SIZE) {
								chunks.push(words.join(' '));
							} else {
								for (let j = 0; j < words.length; j += CHUNK_SIZE - OVERLAP_SIZE) {
									const chunk = words.slice(j, j + CHUNK_SIZE).join(' ');
									if (chunk.length > 50) {
										chunks.push(chunk);
									}
									if (j + CHUNK_SIZE >= words.length) break;
								}
							}

							if (chunks.length === 0) return;

							// --- Batch Embedding ---
							const embeddings = await embeddingService.generateEmbeddings(chunks);

							const ids = chunks.map((_, index) => `${articleId}_${index}`);
							const metadatas = chunks.map((_, index) => ({
								articleId,
								title: article.title,
								url: article.url,
								source: article.source,
								publishedAt: article.published_at,
								chunkIndex: index,
							}));

							await vectorRepository.addDocuments({
								ids,
								embeddings,
								metadatas,
								documents: chunks,
							});
						} catch (e) {
							console.error(`Failed to process article ${item.title}:`, e);
						}
					}),
				);
			}
		}),
	);

	console.log('Import completed.');
	await app.close();
	process.exit(0);
}

bootstrap();
