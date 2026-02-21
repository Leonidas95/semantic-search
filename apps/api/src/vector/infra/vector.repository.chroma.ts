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
		const chromaUrl = this.configService.get<string>('CHROMA_URL', 'http://localhost:8000');
		this.client = new ChromaClient({ path: chromaUrl });

		this.collection = await this.client.getOrCreateCollection({
			name: this.collectionName,
			metadata: { 'hnsw:space': 'cosine' },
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
