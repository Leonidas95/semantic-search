/** biome-ignore-all lint/suspicious/noConsole: needed for logging */
import { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { v4 as uuidv4 } from 'uuid';
import { AppModule } from '../src/app.module';
import { ArticleRepository } from '../src/article/application/repositories/article.repository';
import { EmbeddingService } from '../src/search/application/services/embedding.service';
import { VectorRepository } from '../src/vector/application/repositories/vector.repository';
import { type FeedItem, fetchFeed } from './rss.helper';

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

interface Dependencies {
	articleRepository: ArticleRepository;
	vectorRepository: VectorRepository;
	embeddingService: EmbeddingService;
}

const createChunks = (text: string): string[] => {
	const words = text.split(/\s+/);
	const CHUNK_SIZE = 256;
	const OVERLAP_SIZE = 40;
	const chunks: string[] = [];

	if (words.length <= CHUNK_SIZE) {
		const chunk = words.join(' ');
		if (chunk.length > 50) {
			chunks.push(chunk);
		}
		return chunks;
	}

	for (let j = 0; j < words.length; j += CHUNK_SIZE - OVERLAP_SIZE) {
		const chunk = words.slice(j, j + CHUNK_SIZE).join(' ');
		if (chunk.length > 50) {
			chunks.push(chunk);
		}
		if (j + CHUNK_SIZE >= words.length) break;
	}

	return chunks;
};

const processArticle = async (
	item: FeedItem,
	feedUrl: string,
	{ articleRepository, vectorRepository, embeddingService }: Dependencies,
) => {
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
		source: new URL(feedUrl).hostname,
		published_at: item.isoDate || new Date().toISOString(),
	};

	try {
		await articleRepository.create(article);

		const cleanContent = item.contentSnippet || item.content.replace(/<[^>]*>?/gm, '');
		const chunks = createChunks(cleanContent);

		if (chunks.length === 0) return;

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
		console.error(`Failed to process article "${item.title}":`, e);
	}
};

const processFeed = async (url: string, deps: Dependencies) => {
	console.log(`Fetching feed: ${url}`);
	try {
		const items = await fetchFeed(url);
		console.log(`Found ${items.length} items for ${url}`);

		const BATCH_SIZE = 3;
		for (let i = 0; i < items.length; i += BATCH_SIZE) {
			const batch = items.slice(i, i + BATCH_SIZE);
			await Promise.all(batch.map((item) => processArticle(item, url, deps)));
		}
	} catch (error) {
		console.error(`Error processing feed ${url}:`, error);
	}
};

const bootstrap = async () => {
	let app: INestApplicationContext | null = null;
	try {
		app = await NestFactory.createApplicationContext(AppModule);

		const deps: Dependencies = {
			articleRepository: app.get(ArticleRepository),
			vectorRepository: app.get(VectorRepository),
			embeddingService: app.get(EmbeddingService),
		};

		await Promise.all(FEED_URLS.map((url) => processFeed(url, deps)));

		console.log('Import completed.');
	} catch (error) {
		console.error('Bootstrap failed:', error);
	} finally {
		if (app) {
			await app.close();
		}
		process.exit(0);
	}
};

bootstrap();
