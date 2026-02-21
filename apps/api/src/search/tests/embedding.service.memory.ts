import { EmbeddingService } from '../application/services/embedding.service';

export class MemoryEmbeddingService extends EmbeddingService {
	public embeddings = new Map<string, number[]>();

	async generateEmbedding(text: string): Promise<number[]> {
		return this.embeddings.get(text) || [0, 0, 0];
	}

	async generateEmbeddings(texts: string[]): Promise<number[][]> {
		return Promise.all(texts.map((t) => this.generateEmbedding(t)));
	}
}
