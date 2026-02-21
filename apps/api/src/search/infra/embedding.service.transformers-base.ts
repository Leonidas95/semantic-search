import { OnModuleInit } from '@nestjs/common';
import { FeatureExtractionPipeline, pipeline } from '@xenova/transformers';
import { EmbeddingService } from '../application/services/embedding.service';

export abstract class AbstractTransformersEmbeddingService
	implements OnModuleInit, EmbeddingService
{
	protected abstract readonly modelName: string;
	private pipeline: FeatureExtractionPipeline | null = null;

	async onModuleInit() {
		this.pipeline = (await pipeline(
			'feature-extraction',
			this.modelName,
		)) as FeatureExtractionPipeline;
	}

	async generateEmbedding(text: string): Promise<number[]> {
		const results = await this.generateEmbeddings([text]);
		return results[0];
	}

	async generateEmbeddings(texts: string[]): Promise<number[][]> {
		if (!this.pipeline) {
			throw new Error('Feature pipeline not initialized');
		}

		const cleanTexts = texts.map((text) => text.replace(/\s+/g, ' ').trim());

		const output = await this.pipeline(cleanTexts, { pooling: 'mean', normalize: true });

		if (cleanTexts.length === 1) {
			return [Array.from(output.data)];
		}

		const dims = output.dims; // [batchSize, embeddingSize]
		const batchSize = dims[0];
		const embeddingSize = dims[1];
		const data = output.data;

		const results: number[][] = [];
		for (let i = 0; i < batchSize; i++) {
			const start = i * embeddingSize;
			const end = start + embeddingSize;
			results.push(Array.from(data.slice(start, end)));
		}

		return results;
	}
}
