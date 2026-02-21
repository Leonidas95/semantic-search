import { Injectable } from '@nestjs/common';
import { AbstractTransformersEmbeddingService } from './embedding.service.transformers-base';

@Injectable()
export class EmbeddingServiceTransformersMini extends AbstractTransformersEmbeddingService {
	protected readonly modelName = 'Xenova/all-MiniLM-L6-v2';
}
