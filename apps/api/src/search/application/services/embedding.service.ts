export abstract class EmbeddingService {
	abstract generateEmbedding(text: string): Promise<number[]>;
	abstract generateEmbeddings(texts: string[]): Promise<number[][]>;
}
