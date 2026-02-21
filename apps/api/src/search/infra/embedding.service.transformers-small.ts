import { Injectable } from '@nestjs/common';
import { AbstractTransformersEmbeddingService } from './embedding.service.transformers-base';

@Injectable()
export class EmbeddingServiceTransformersSmall extends AbstractTransformersEmbeddingService {
	protected readonly modelName = 'Xenova/bge-small-en-v1.5';
}
