import { Injectable } from '@nestjs/common';
import { VectorRepository } from 'src/vector/application/repositories/vector.repository';
import { EmbeddingService } from '../services/embedding.service';

export interface SearchResult {
	title: string;
	url: string;
	source: string;
	published_at: string;
	score: number;
	snippet: string;
}

@Injectable()
export class SearchUseCase {
	constructor(
		private embeddingService: EmbeddingService,
		private vectorRepository: VectorRepository,
	) {}

	async execute(query: string, limit: number = 10): Promise<SearchResult[]> {
		const queryEmbedding = await this.embeddingService.generateEmbedding(query);
		const results = await this.vectorRepository.search(queryEmbedding, limit * 2); // Fetch more chunks to group

		if (!results || !results.ids || results.ids.length === 0) {
			return [];
		}

		const chunks = results.ids[0].map((id, index) => ({
			id,
			distance: results.distances?.[0]?.[index] || 0,
			metadata: results.metadatas?.[0]?.[index] || {},
			text: results.documents?.[0]?.[index] || '',
		}));

		// Group by article to avoid returning multiple chunks from same article
		const groupedResults = new Map<string, SearchResult>();

		for (const chunk of chunks) {
			const articleId = String(chunk.metadata.articleId);
			if (!groupedResults.has(articleId)) {
				// Find article details if needed, or use metadata
				// We stored metadata so we can use it directly
				groupedResults.set(articleId, {
					title: String(chunk.metadata.title),
					url: String(chunk.metadata.url),
					source: String(chunk.metadata.source),
					published_at: String(chunk.metadata.publishedAt),
					score: 1 - chunk.distance, // Convert distance to similarity score
					snippet: chunk.text, // Use the best matching chunk as snippet
				});
			}
		}

		return Array.from(groupedResults.values()).slice(0, limit);
	}
}
