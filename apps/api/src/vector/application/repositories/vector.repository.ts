export abstract class VectorRepository {
	abstract addDocuments({
		ids,
		embeddings,
		metadatas,
		documents,
	}: {
		ids: string[];
		embeddings: number[][];
		metadatas: any[];
		documents: string[];
	}): Promise<void>;

	abstract search(queryEmbedding: number[], limit: number): Promise<any>;
}
