import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { VectorRepository } from './application/repositories/vector.repository';
import { VectorRepositoryChroma } from './infra/vector.repository.chroma';

@Global()
@Module({
	imports: [ConfigModule],
	providers: [{ provide: VectorRepository, useClass: VectorRepositoryChroma }],
	exports: [{ provide: VectorRepository, useClass: VectorRepositoryChroma }],
})
export class VectorModule {}
