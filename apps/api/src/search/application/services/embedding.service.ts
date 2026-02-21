import { Injectable, OnModuleInit } from '@nestjs/common';

@Injectable()
export class EmbeddingService implements OnModuleInit {
	private pipeline: any;
	private readonly modelName = 'Xenova/all-MiniLM-L6-v2';

	async onModuleInit() {
		// Dynamically import to avoid issues with CommonJS/ESM if any
		const { pipeline } = await import('@xenova/transformers');
		this.pipeline = await pipeline('feature-extraction', this.modelName);
	}

	async generateEmbedding(text: string): Promise<number[]> {
		if (!this.pipeline) {
			throw new Error('Embedding model not loaded');
		}
		const cleanText = text.replace(/\s+/g, ' ').trim();

		const output = await this.pipeline(cleanText, { pooling: 'mean', normalize: true });

		return Array.from(output.data);
	}
}
