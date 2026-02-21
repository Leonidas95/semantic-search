import { Test, TestingModule } from '@nestjs/testing';
import { MemoryEmbeddingService } from 'src/search/tests/embedding.service.memory';
import { VectorRepository } from 'src/vector/application/repositories/vector.repository';
import { MemoryVectorRepository } from 'src/vector/tests/vector.repository.memory';
import { EmbeddingService } from '../services/embedding.service';
import { SearchUseCase } from './search.use-case';

describe('SearchUseCase', () => {
	let useCase: SearchUseCase;
	let embeddingService: MemoryEmbeddingService;
	let vectorRepository: MemoryVectorRepository;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				SearchUseCase,
				{
					provide: EmbeddingService,
					useClass: MemoryEmbeddingService,
				},
				{
					provide: VectorRepository,
					useClass: MemoryVectorRepository,
				},
			],
		}).compile();

		useCase = module.get<SearchUseCase>(SearchUseCase);
		embeddingService = module.get<MemoryEmbeddingService>(EmbeddingService);
		vectorRepository = module.get<MemoryVectorRepository>(VectorRepository);
	});

	it('should return search results and use correct parameters', async () => {
		const query = 'test query';
		const expectedEmbedding = [0.1, 0.2, 0.3];
		embeddingService.embeddings.set(query, expectedEmbedding);

		vectorRepository.searchResult = {
			ids: [['id1']],
			distances: [[0.1]],
			metadatas: [
				[
					{
						articleId: 'art1',
						title: 'Title 1',
						url: 'http://link1',
						source: 'Source 1',
						publishedAt: '2024-01-01',
					},
				],
			],
			documents: [['Chunk text 1']],
		};

		const results = await useCase.execute(query, 5);

		expect(vectorRepository.lastQueryEmbedding).toEqual(expectedEmbedding);
		expect(vectorRepository.lastSearchLimit).toBe(10);

		expect(results).toHaveLength(1);
		expect(results[0]).toEqual({
			title: 'Title 1',
			url: 'http://link1',
			source: 'Source 1',
			published_at: '2024-01-01',
			score: 0.9,
			snippet: 'Chunk text 1',
		});
	});

	it('should deduplicate results by articleId', async () => {
		vectorRepository.searchResult = {
			ids: [['id1', 'id2']],
			distances: [[0.1, 0.2]],
			metadatas: [
				[
					{ articleId: 'art1', title: 'T1', url: 'U1', source: 'S1', publishedAt: 'P1' },
					{ articleId: 'art1', title: 'T1', url: 'U1', source: 'S1', publishedAt: 'P1' },
				],
			],
			documents: [['Doc 1', 'Doc 2']],
		};

		const results = await useCase.execute('query');

		expect(results).toHaveLength(1);
		expect(results[0].title).toBe('T1');
	});

	it('should return empty array when no results', async () => {
		vectorRepository.searchResult = { ids: [[]] };

		const results = await useCase.execute('query');

		expect(results).toEqual([]);
	});
});
