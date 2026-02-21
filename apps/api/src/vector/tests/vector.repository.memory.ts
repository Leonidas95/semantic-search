import { VectorRepository } from '../application/repositories/vector.repository';

export class MemoryVectorRepository extends VectorRepository {
	public searchResult: any = { ids: [[]] };
	public lastSearchLimit?: number;
	public lastQueryEmbedding?: number[];

	async addDocuments(): Promise<void> {}

	async search(queryEmbedding: number[], limit: number): Promise<any> {
		this.lastQueryEmbedding = queryEmbedding;
		this.lastSearchLimit = limit;
		return this.searchResult;
	}
}
