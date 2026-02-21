import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChromaClient, Collection } from 'chromadb';
import { VectorRepository } from '../application/repositories/vector.repository';

@Injectable()
export class VectorRepositoryChroma implements OnModuleInit, VectorRepository {
	private client: ChromaClient;
	private collection: Collection;
	private readonly collectionName = 'article_chunks';

	constructor(private configService: ConfigService) {}

	async onModuleInit() {
		const chromaUrlStr = this.configService.get<string>('CHROMA_URL', 'http://localhost:8000');
		const url = new URL(chromaUrlStr);

		this.client = new ChromaClient({
			host: url.hostname,
			port: url.port ? Number.parseInt(url.port) : url.protocol === 'https:' ? 443 : 80,
			ssl: url.protocol === 'https:',
			tenant: 'default_tenant',
			database: 'default_database',
		});

		this.collection = await this.client.getOrCreateCollection({
			name: this.collectionName,
			metadata: { 'hnsw:space': 'cosine' },
			// Explicitly set to null because we provide embeddings manually
			// from our own EmbeddingService (transformers.js)
			embeddingFunction: null as any,
		});
	}

	async addDocuments({
		ids,
		embeddings,
		metadatas,
		documents,
	}: {
		ids: string[];
		embeddings: number[][];
		metadatas: any[];
		documents: string[];
	}) {
		if (ids.length === 0) return;

		await this.collection.add({
			ids,
			embeddings,
			metadatas,
			documents,
		});
	}

	async search(queryEmbedding: number[], limit: number = 5) {
		const results = await this.collection.query({
			queryEmbeddings: [queryEmbedding],
			nResults: limit,
			include: ['metadatas', 'documents', 'distances'] as any,
		});

		return results;
	}
}
